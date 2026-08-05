import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { formatCents } from "@/lib/queries/cart";

export const Route = createFileRoute("/_authenticated/admin/commerce")({
  component: AdminCommerce,
});

interface OrderRow {
  id: string;
  product_slug: string;
  order_ref: string;
  amount_cents: number | null;
  currency: string;
  status: string;
  environment: string;
  created_at: string;
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-5 shadow-soft">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-2xl font-semibold text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function AdminCommerce() {
  const orders = useQuery({
    queryKey: ["admin", "commerce", "orders"],
    queryFn: async (): Promise<OrderRow[]> => {
      const { data, error } = await supabase
        .from("orders")
        .select("id,product_slug,order_ref,amount_cents,currency,status,environment,created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });

  const subs = useQuery({
    queryKey: ["admin", "commerce", "subscriptions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("id,plan_tier,status,environment,created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });

  if (orders.isLoading || subs.isLoading) return <LoadingBlock label="Loading commerce data" />;
  if (orders.error || subs.error) return <ErrorState onRetry={() => void orders.refetch()} />;

  const rows = orders.data ?? [];
  const paid = rows.filter((o) => o.status === "paid");
  const revenue = paid.reduce((sum, o) => sum + (o.amount_cents ?? 0), 0);
  const aov = paid.length ? Math.round(revenue / paid.length) : 0;
  const activeSubs = (subs.data ?? []).filter((s) =>
    ["active", "trialing", "past_due"].includes(s.status),
  );
  const mrrByTier = activeSubs.reduce<Record<string, number>>((acc, s) => {
    acc[s.plan_tier] = (acc[s.plan_tier] ?? 0) + 1;
    return acc;
  }, {});

  const topProducts = Object.entries(
    paid.reduce<Record<string, number>>((acc, o) => {
      acc[o.product_slug] = (acc[o.product_slug] ?? 0) + (o.amount_cents ?? 0);
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Gross revenue" value={formatCents(revenue)} hint={`${paid.length} paid orders`} />
        <Stat label="Average order value" value={formatCents(aov)} />
        <Stat label="Active memberships" value={String(activeSubs.length)} />
        <Stat
          label="Tiers in use"
          value={Object.keys(mrrByTier).length ? Object.keys(mrrByTier).join(", ") : "—"}
        />
      </div>

      <section className="rounded-2xl border border-border bg-background p-5 shadow-soft">
        <h2 className="font-display text-sm font-semibold text-ink">Revenue by product</h2>
        {topProducts.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No paid orders recorded yet.</p>
        ) : (
          <ul className="mt-4 space-y-2 text-sm">
            {topProducts.map(([slug, cents]) => (
              <li key={slug} className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">{slug}</span>
                <span className="font-medium text-ink">{formatCents(cents)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-display text-sm font-semibold text-ink">Recent orders</h2>
          <p className="text-xs text-muted-foreground">Latest {rows.length} records</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">Recent orders</caption>
            <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Reference</th>
                <th scope="col" className="px-5 py-3 font-medium">Product</th>
                <th scope="col" className="px-5 py-3 font-medium">Amount</th>
                <th scope="col" className="px-5 py-3 font-medium">Status</th>
                <th scope="col" className="px-5 py-3 font-medium">Env</th>
                <th scope="col" className="px-5 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id} className="border-t border-border">
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                    {o.order_ref}
                  </td>
                  <td className="px-5 py-3 font-medium text-ink">{o.product_slug}</td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {formatCents(o.amount_cents ?? 0, (o.currency ?? "usd").toUpperCase())}
                  </td>
                  <td className="px-5 py-3 capitalize text-muted-foreground">{o.status}</td>
                  <td className="px-5 py-3 text-muted-foreground">{o.environment}</td>
                  <td className="px-5 py-3 text-muted-foreground">{o.created_at.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
