import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, History, Lock, ShoppingCart, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { track } from "@/lib/analytics";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { ProductCard } from "@/components/store/ProductCard";
import { StatusBadge } from "@/components/vault/StatusBadge";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useStripeCheckout } from "@/hooks/useStripeCheckout";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { paymentsConfigured } from "@/lib/stripe";
import { assetsQuery } from "@/lib/queries/assets";
import { productReleasesQuery, productsQuery, useEntitlements } from "@/lib/queries/commerce";
import { useCart } from "@/lib/queries/cart";
import { ProductReviews } from "@/components/store/ProductReviews";

const SITE_URL = "https://www.aibusinesshubcom.com";

function clampDescription(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= 158) return clean;
  return `${clean.slice(0, 155).trimEnd()}…`;
}

export const Route = createFileRoute("/store/$slug")({
  loader: ({ context, params }) =>
    context.queryClient
      .ensureQueryData(productsQuery)
      .then((products) => products.find((p) => p.slug === params.slug) ?? null)
      .catch(() => null),
  head: ({ params, loaderData }) => {
    const product = loaderData ?? null;
    const name = product?.title ?? "Product";
    const title = `${name} — AI Business Hub™`.slice(0, 60);
    const description = clampDescription(
      product
        ? `${product.summary || product.subtitle} Included assets, version ${product.version}, and lifetime 1.x updates.`
        : "Product details, included assets, and version history from the AI Business Hub store.",
    );
    const url = `${SITE_URL}/store/${params.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: product
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Product",
                name: product.title,
                description: clampDescription(product.summary || product.subtitle),
                category: product.category,
                brand: { "@type": "Brand", name: "AI Business Hub" },
                url,
                offers: {
                  "@type": "Offer",
                  price: ((product.priceCents ?? 0) / 100).toFixed(2),
                  priceCurrency: "USD",
                  availability: "https://schema.org/InStock",
                  url,
                },
              }),
            },
          ]
        : [],
    };
  },
  component: ProductDetailPage,
});

function Panel({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
      <h2 className="font-display text-lg font-semibold text-ink">{heading}</h2>
      <div className="mt-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function ProductDetailPage() {
  const { slug } = Route.useParams();
  const products = useQuery(productsQuery);
  const releases = useQuery(productReleasesQuery(slug));
  const assets = useQuery(assetsQuery);
  const { userId, user } = useAuth();
  const { slugs: owned, acquire } = useEntitlements();
  const { openCheckout, isOpen, checkoutElement } = useStripeCheckout();
  const cart = useCart();

  if (products.isLoading)
    return (
      <PageShell>
        <div className="container-page pt-32 pb-20">
          <LoadingBlock label="Loading product" />
        </div>
      </PageShell>
    );

  if (products.error)
    return (
      <PageShell>
        <div className="container-page pt-32 pb-20">
          <ErrorState onRetry={() => void products.refetch()} />
        </div>
      </PageShell>
    );

  const product = (products.data ?? []).find((p) => p.slug === slug);
  if (!product)
    return (
      <PageShell>
        <div className="container-page pt-32 pb-20">
          <EmptyState
            title="Product not found"
            description="That product is not in the catalogue."
            action={
              <Button asChild className="rounded-xl">
                <Link to="/store">Back to the store</Link>
              </Button>
            }
          />
        </div>
      </PageShell>
    );

  const pool = assets.data ?? [];
  const included = product.assetIds
    .map((id) => pool.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
  const preview = included.slice(0, 3);
  const isOwned = owned.includes(product.slug);
  const catalogue = products.data ?? [];
  const bundled = product.bundleProductSlugs
    .map((bs) => catalogue.find((p) => p.slug === bs))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const relatedProducts = catalogue
    .filter((p) => p.slug !== product.slug && p.is_active !== false && !owned.includes(p.slug))
    .map((p) => ({
      product: p,
      score:
        (p.category === product.category ? 3 : 0) +
        (p.collectionSlug && p.collectionSlug === product.collectionSlug ? 2 : 0) +
        (p.accessType === product.accessType ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((r) => r.product);

  const cta = isOwned
    ? "In your library"
    : product.accessType === "Free"
      ? "Get it free"
      : `Purchase · ${product.priceLabel}`;

  const isPaid = product.accessType !== "Free";
  const canBuy = isPaid && Boolean(product.priceId) && paymentsConfigured();

  const startPurchase = () => {
    track("checkout_start", { product: product.slug, price: product.priceLabel });
    if (canBuy) {
      openCheckout({
        intent: { mode: "product", priceId: product.priceId as string, productSlug: product.slug },
        returnUrl: `${window.location.origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}&product=${product.slug}`,
      });
      return;
    }
    acquire.mutate(
      {
        slug: product.slug,
        title: product.title,
        accessType: product.accessType,
        priceLabel: product.priceLabel,
        version: product.version,
      },
      {
        onSuccess: (r) => toast.success("Added to My Library", { description: r.message }),
        onError: (e) =>
          toast.error("Could not complete that", { description: (e as Error).message }),
      },
    );
  };

  return (
    <PageShell>
      {isPaid && <PaymentTestModeBanner />}
      <PageHeader eyebrow={product.category} title={product.title} description={product.summary}>
        {isOwned ? (
          <Button size="lg" asChild className="rounded-xl px-7">
            <Link to="/my-library">Open in My Library</Link>
          </Button>
        ) : userId ? (
          <Button
            size="lg"
            className="rounded-xl px-7"
            disabled={acquire.isPending || isOpen}
            onClick={startPurchase}
          >
            {product.accessType === "Free" ? (
              <Sparkles className="size-4" aria-hidden="true" />
            ) : (
              <Lock className="size-4" aria-hidden="true" />
            )}
            {acquire.isPending ? "Processing…" : cta}
          </Button>
        ) : (
          <Button size="lg" asChild className="rounded-xl px-7">
            <Link to="/register">
              {product.accessType === "Free" ? "Create a free account" : `Get started · ${product.priceLabel}`}
            </Link>
          </Button>
        )}
        {userId && !isOwned && isPaid && (
          <Button
            size="lg"
            variant="outline"
            className="rounded-xl px-7"
            disabled={cart.add.isPending}
            onClick={() =>
              cart.add.mutate(
                { productSlug: product.slug },
                {
                  onSuccess: () => {
                    track("add_to_cart", { product: product.slug });
                    toast.success("Added to cart", { description: product.title });
                  },
                  onError: (e) =>
                    toast.error("Could not add to cart", { description: (e as Error).message }),
                },
              )
            }
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            Add to cart
          </Button>
        )}
        <Button size="lg" variant="outline" asChild className="rounded-xl px-7">
          <Link to="/store">
            <ArrowLeft className="size-4" aria-hidden="true" />
            All products
          </Link>
        </Button>
      </PageHeader>

      <div className="container-page grid gap-6 py-14 xl:grid-cols-[1.6fr_1fr] sm:py-20">
        <div className="space-y-6">
          {checkoutElement && (
            <section aria-label="Secure checkout" className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-ink">Secure checkout</h2>
              {checkoutElement}
            </section>
          )}

          <Panel heading="Overview">
            <p>{product.overview}</p>
          </Panel>

          <Panel heading="What's included">
            <ul className="grid gap-2 sm:grid-cols-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted-foreground">
              {included.length} vault assets are unlocked with this product.
            </p>
          </Panel>

          <Panel heading="Preview assets">
            {preview.length === 0 ? (
              <p>Asset previews are being prepared for this product.</p>
            ) : (
              <ul className="space-y-3">
                {preview.map((a) => (
                  <li
                    key={a.id}
                    className="rounded-xl border border-border p-4"
                  >
                    <span className="flex flex-wrap items-center gap-2 text-[0.7rem] text-muted-foreground">
                      <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono">{a.id}</span>
                      <span className="rounded-md bg-primary/10 px-1.5 py-0.5 font-medium text-primary">
                        {a.type}
                      </span>
                      <StatusBadge status={a.status} />
                    </span>
                    <p className="mt-2 text-sm font-semibold text-ink">{a.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{a.summary}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
              <History className="size-4 text-primary" aria-hidden="true" />
              Version history
            </h2>
            {releases.isLoading ? (
              <p className="mt-3 text-sm text-muted-foreground">Loading release history…</p>
            ) : (releases.data ?? []).length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No releases recorded yet.</p>
            ) : (
              <ol className="mt-4 space-y-4 border-l border-border pl-5">
                {(releases.data ?? []).map((r) => (
                  <li key={r.version} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full bg-primary"
                    />
                    <p className="text-sm font-semibold text-ink">
                      v{r.version}{" "}
                      <span className="font-normal text-muted-foreground">· {r.releasedOn}</span>
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">{r.notes}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {bundled.length > 0 && (
            <Panel heading="Included in this bundle">
              <ul className="space-y-3">
                {bundled.map((b) => (
                  <li key={b.slug} className="rounded-xl border border-border p-4">
                    <Link
                      to="/store/$slug"
                      params={{ slug: b.slug }}
                      className="text-sm font-semibold text-ink hover:text-primary"
                    >
                      {b.title}
                    </Link>
                    <p className="mt-1 text-xs text-muted-foreground">{b.subtitle}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <ProductReviews productSlug={product.slug} canReview={isOwned} />

          <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
            <h2 className="font-display text-lg font-semibold text-ink">
              Frequently asked questions
            </h2>
            {product.faqs.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Questions about this product? Reach out from the contact page.
              </p>
            ) : (
              <Accordion type="single" collapsible className="mt-2">
                {product.faqs.map((f, i) => (
                  <AccordionItem key={f.q} value={`faq-${i}`}>
                    <AccordionTrigger className="text-left text-sm font-medium text-ink">
                      {f.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                      {f.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <Panel heading="At a glance">
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Access</dt>
                <dd className="font-medium text-ink">{product.accessType}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Price</dt>
                <dd className="font-medium text-ink">
                  {product.accessType === "Free" ? "Free" : product.priceLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Current version</dt>
                <dd className="font-medium text-ink">v{product.version}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Included assets</dt>
                <dd className="font-medium text-ink">{included.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Format</dt>
                <dd className="font-medium text-ink">
                  {product.productType === "bundle"
                    ? "Bundle"
                    : product.productType === "subscription"
                      ? `Subscription (${product.recurringInterval ?? "monthly"})`
                      : "One-time purchase"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Licence</dt>
                <dd className="font-medium text-ink">Personal, lifetime 1.x updates</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">
              {canBuy
                ? "Checkout is processed securely by our payment provider. Access is granted automatically once payment clears."
                : isPaid
                  ? "Live checkout for this product is not configured yet — access is granted in demo mode without taking payment."
                  : "This product is free. It is added straight to your library."}
            </p>
          </Panel>

          {relatedProducts.length > 0 && (
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Related products</h2>
              <div className="mt-4 grid gap-5">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.slug} product={p} owned={owned.includes(p.slug)} />
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </PageShell>
  );
}