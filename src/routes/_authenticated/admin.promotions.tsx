import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { formatCents } from "@/lib/queries/cart";
import { getStripeEnvironment } from "@/lib/stripe";
import { listStripePromotionCodes, type AdminPromotionCode } from "@/utils/payments.functions";

export const Route = createFileRoute("/_authenticated/admin/promotions")({
  component: AdminPromotions,
});

interface OrderPromotionRow {
  promotion_code: string | null;
  discount_cents: number | null;
  amount_cents: number | null;
  status: string;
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

function AdminPromotions() {
  const stripeCodes = useQuery({
    queryKey: ["admin", "promotions", "stripe"],
    queryFn: async (): Promise<AdminPromotionCode[]> => {
      const result = await listStripePromotionCodes({
        data: { environment: getStripeEnvironment() },
      });
      if ("error" in result) throw new Error(result.error);
      return result.codes;
    },
  });

  const orders = useQuery({
    queryKey: ["admin", "promotions", "orders"],
    queryFn: async (): Promise<OrderPromotionRow[]> => {
      const { data, error } = await supabase
        .from("orders")
        .select("promotion_code,discount_cents,amount_cents,status")
        .limit(1000);
      if (error) throw error;
      return (data ?? []) as unknown as OrderPromotionRow[];
    },
  });

  if (stripeCodes.isLoading || orders.isLoading) return <LoadingBlock label="Loading promotions" />;
  if (stripeCodes.error || orders.error)
    return <ErrorState onRetry={() => void stripeCodes.refetch()} />;

  const rows = orders.data ?? [];
  const paid = rows.filter((o) => o.status === "paid");
  const redeemed = paid.filter((o) => o.promotion_code);
  const revenue = redeemed.reduce((sum, o) => sum + (o.amount_cents ?? 0), 0);
  const discounted = redeemed.reduce((sum, o) => sum + (o.discount_cents ?? 0), 0);
  const byCode = redeemed.reduce<Record<string, { count: number; revenue: number; discount: number }>>(
    (acc, o) => {
      const key = o.promotion_code as string;
      const entry = acc[key] ?? { count: 0, revenue: 0, discount: 0 };
      entry.count += 1;
      entry.revenue += o.amount_cents ?? 0;
      entry.discount += o.discount_cents ?? 0;
      acc[key] = entry;
      return acc;
    },
    {},
  );
  const topCodes = Object.entries(byCode).sort((a, b) => b[1].count - a[1].count);
  const codes = stripeCodes.data ?? [];
  const conversion = paid.length ? Math.round((redeemed.length / paid.length) * 1000) / 10 : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Redemptions" value={String(redeemed.length)} hint={`${conversion}% of paid orders`} />
        <Stat label="Revenue with a code" value={formatCents(revenue)} />
        <Stat label="Revenue discounted" value={formatCents(discounted)} />
        <Stat
          label="Active codes"
          value={String(codes.filter((c) => c.active).length)}
          hint={`${codes.filter((c) => c.expired || !c.active).length} inactive or expired`}
        />
      </div>

      <section className="rounded-2xl border border-border bg-background p-5 shadow-soft">
        <h2 className="font-display text-sm font-semibold text-ink">Most-used codes</h2>
        {topCodes.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No codes redeemed yet.</p>
        ) : (
          <ul className="mt-4 space-y-2 text-sm">
            {topCodes.map(([code, s]) => (
              <li key={code} className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-ink">{code}</span>
                <span className="text-muted-foreground">
                  {s.count} redemptions · {formatCents(s.revenue)} collected ·{" "}
                  {formatCents(s.discount)} discounted
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {codes.length === 0 ? (
        <EmptyState
          title="No promotion codes yet"
          description="Promotion codes created in your payment provider appear here automatically."
        />
      ) : (
    <section
      aria-labelledby="admin-promotions"
      className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft"
    >
      <div className="border-b border-border px-5 py-4">
        <h2 id="admin-promotions" className="font-display text-sm font-semibold text-ink">
          Promotion codes
        </h2>
        <p className="text-xs text-muted-foreground">{codes.length} codes</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <caption className="sr-only">Promotion codes</caption>
          <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Code</th>
              <th scope="col" className="px-5 py-3 font-medium">Discount</th>
              <th scope="col" className="px-5 py-3 font-medium">Redeemed</th>
              <th scope="col" className="px-5 py-3 font-medium">Limit</th>
              <th scope="col" className="px-5 py-3 font-medium">Status</th>
              <th scope="col" className="px-5 py-3 font-medium">Expires</th>
            </tr>
          </thead>
          <tbody>
            {codes.map((p) => (
              <tr key={p.code} className="border-t border-border">
                <td className="px-5 py-3 font-mono text-xs text-ink">{p.code}</td>
                <td className="px-5 py-3 text-muted-foreground">{p.discountLabel}</td>
                <td className="px-5 py-3 text-muted-foreground">{p.timesRedeemed}</td>
                <td className="px-5 py-3 text-muted-foreground">{p.maxRedemptions ?? "∞"}</td>
                <td className="px-5 py-3 text-muted-foreground">
                  {p.active ? "Active" : p.expired ? "Expired" : "Inactive"}
                </td>
                <td className="px-5 py-3 text-muted-foreground">
                  {p.expiresAt ? p.expiresAt.slice(0, 10) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
      )}
    </div>
  );
}
