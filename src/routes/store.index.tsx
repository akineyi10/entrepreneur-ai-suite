import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { ProductCard } from "@/components/store/ProductCard";
import { EmptyState, ErrorState, LoadingCards } from "@/components/state/DataStates";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { productsQuery } from "@/lib/queries/commerce";
import { cn } from "@/lib/utils";

const title = "Store — AI Business Hub™ products and libraries";
const description =
  "Browse the AI Business Hub product catalogue: the Starter System, Launch Kit, and the framework, prompt, worksheet, and template libraries.";

export const Route = createFileRoute("/store/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://www.aibusinesshubcom.com/store" },
    ],
    links: [{ rel: "canonical", href: "https://www.aibusinesshubcom.com/store" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "AI Business Hub™ Store",
          description,
          url: "https://www.aibusinesshubcom.com/store",
          isPartOf: {
            "@type": "WebSite",
            name: "AI Business Hub",
            url: "https://www.aibusinesshubcom.com",
          },
        }),
      },
    ],
  }),
  component: StorePage,
});

const ACCESS = ["All", "Free", "Premium"] as const;

function StorePage() {
  const { data = [], isLoading, error, refetch } = useQuery(productsQuery);
  const [q, setQ] = useState("");
  const [access, setAccess] = useState<(typeof ACCESS)[number]>("All");
  const [category, setCategory] = useState<string | null>(null);

  const visible = useMemo(() => data.filter((p) => p.is_active !== false), [data]);

  const categories = useMemo(
    () => Array.from(new Set(visible.map((p) => p.category))).sort(),
    [visible],
  );

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return visible.filter((p) => {
      if (access !== "All" && p.accessType !== access) return false;
      if (category && p.category !== category) return false;
      if (!needle) return true;
      return `${p.title} ${p.subtitle} ${p.summary} ${p.category}`.toLowerCase().includes(needle);
    });
  }, [visible, q, access, category]);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Store"
        title="Products built to be used, not just read"
        description="Every product is a packaged set of vault assets with its own version history and lifetime Version 1.x updates."
      />

      <section className="container-page py-14 sm:py-20">
        <div className="rounded-2xl border border-border bg-background p-5 shadow-soft">
          <div className="grid gap-4 md:grid-cols-[minmax(0,320px)_1fr]">
            <div>
              <Label htmlFor="store-search" className="text-xs text-muted-foreground">
                Search products
              </Label>
              <div className="relative mt-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="store-search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Starter System, prompts, templates…"
                  className="h-11 rounded-xl pl-9"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p
                  id="store-access-label"
                  className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                >
                  Access
                </p>
                <div role="group" aria-labelledby="store-access-label" className="mt-2 flex flex-wrap gap-2">
                  {ACCESS.map((a) => (
                    <Chip key={a} active={access === a} onClick={() => setAccess(a)}>
                      {a}
                    </Chip>
                  ))}
                </div>
              </div>
              <div>
                <p
                  id="store-category-label"
                  className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                >
                  Category
                </p>
                <div role="group" aria-labelledby="store-category-label" className="mt-2 flex flex-wrap gap-2">
                  <Chip active={!category} onClick={() => setCategory(null)}>
                    All
                  </Chip>
                  {categories.map((c) => (
                    <Chip
                      key={c}
                      active={category === c}
                      onClick={() => setCategory(category === c ? null : c)}
                    >
                      {c}
                    </Chip>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <p aria-live="polite" className="mt-6 text-sm text-muted-foreground">
          Showing {results.length} of {visible.length} products
        </p>

        <div className="mt-4">
          {isLoading ? (
            <LoadingCards count={6} label="Loading products" />
          ) : error ? (
            <ErrorState onRetry={() => void refetch()} />
          ) : results.length === 0 ? (
            <EmptyState
              title="No products match those filters"
              description="Try a different keyword, or clear the access and category filters."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {results.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border text-muted-foreground hover:border-primary/40 hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}