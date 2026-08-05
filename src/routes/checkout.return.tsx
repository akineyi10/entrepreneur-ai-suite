import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { productsQuery } from "@/lib/queries/commerce";
import { track } from "@/lib/analytics";

export const Route = createFileRoute("/checkout/return")({
  head: () => ({
    meta: [
      { title: "Thank you for your order — AI Business Hub™" },
      { name: "description", content: "Your purchase is confirmed and your product is unlocked in My Library." },
      { property: "og:title", content: "Thank you for your order — AI Business Hub™" },
      { property: "og:description", content: "Your purchase is confirmed and your product is unlocked in My Library." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { session_id?: string; product?: string } => ({
    ...(typeof search["session_id"] === "string" ? { session_id: search["session_id"] } : {}),
    ...(typeof search["product"] === "string" ? { product: search["product"] } : {}),
  }),
  component: CheckoutReturnPage,
});

function CheckoutReturnPage() {
  const { session_id: sessionId, product: productSlug } = Route.useSearch();
  const { userId } = useAuth();
  const products = useQuery(productsQuery);

  const order = useQuery({
    queryKey: ["order-by-session", sessionId, userId],
    enabled: Boolean(sessionId && userId),
    refetchInterval: (q) => (q.state.data ? false : 2000),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("order_ref,amount_label,status,product_slug,license_key")
        .eq("checkout_session_id", sessionId as string)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const product = (products.data ?? []).find(
    (p) => p.slug === (order.data?.product_slug ?? productSlug),
  );
  const settled = Boolean(order.data);

  useEffect(() => {
    if (!order.data) return;
    track("purchase", {
      product: order.data.product_slug,
      order_ref: order.data.order_ref,
      amount: order.data.amount_label,
    });
  }, [order.data]);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Order confirmation"
        title={settled ? "Thank you — your order is complete" : "Finalising your order…"}
        description={
          settled
            ? "Your product has been unlocked and added to My Library."
            : "We're confirming your payment. This usually takes just a few seconds."
        }
      >
        <Button size="lg" asChild className="rounded-xl px-7">
          <Link to="/my-library">
            Open My Library
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
        <Button size="lg" variant="outline" asChild className="rounded-xl px-7">
          <Link to="/dashboard">Continue learning</Link>
        </Button>
      </PageHeader>

      <div className="container-page py-14 sm:py-20">
        <section
          aria-live="polite"
          className="mx-auto max-w-2xl rounded-2xl border border-border bg-background p-8 shadow-soft"
        >
          {!settled ? (
            <p className="flex items-center gap-3 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Waiting for payment confirmation…
            </p>
          ) : (
            <>
              <p className="flex items-center gap-3 font-display text-lg font-semibold text-ink">
                <CheckCircle2 className="size-5 text-success" aria-hidden="true" />
                {product?.title ?? order.data?.product_slug}
              </p>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Order number</dt>
                  <dd className="font-mono text-ink">{order.data?.order_ref}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Amount</dt>
                  <dd className="font-medium text-ink">{order.data?.amount_label}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Payment status</dt>
                  <dd className="font-medium text-ink">{order.data?.status}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">License key</dt>
                  <dd className="font-mono text-ink">{order.data?.license_key}</dd>
                </div>
              </dl>
              <p className="mt-6 text-xs text-muted-foreground">
                A receipt has been emailed to you. You can review every purchase on the Orders page.
              </p>
            </>
          )}
        </section>
      </div>
    </PageShell>
  );
}
