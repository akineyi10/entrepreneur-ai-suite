import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";

export const Route = createFileRoute("/_authenticated/admin/promotions")({
  component: AdminPromotions,
});

interface PromotionRow {
  code: string;
  kind: string;
  discount_percent: number | null;
  discount_cents: number | null;
  product_slug: string | null;
  max_redemptions: number | null;
  active: boolean;
  expires_at: string | null;
}

function AdminPromotions() {
  const { data = [], isLoading, error, refetch } = useQuery({
    queryKey: ["admin", "promotions"],
    queryFn: async (): Promise<PromotionRow[]> => {
      const { data, error } = await supabase
        .from("promotions")
        .select(
          "code,kind,discount_percent,discount_cents,product_slug,max_redemptions,active,expires_at",
        )
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as unknown as PromotionRow[];
    },
  });

  if (isLoading) return <LoadingBlock label="Loading promotions" />;
  if (error) return <ErrorState onRetry={() => void refetch()} />;
  if (data.length === 0)
    return (
      <EmptyState
        title="No promotions yet"
        description="Coupons, discount codes, referral codes and gift codes will appear here once created."
      />
    );

  return (
    <section
      aria-labelledby="admin-promotions"
      className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft"
    >
      <div className="border-b border-border px-5 py-4">
        <h2 id="admin-promotions" className="font-display text-sm font-semibold text-ink">
          Promotions
        </h2>
        <p className="text-xs text-muted-foreground">{data.length} codes</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <caption className="sr-only">Promotion codes</caption>
          <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Code</th>
              <th scope="col" className="px-5 py-3 font-medium">Type</th>
              <th scope="col" className="px-5 py-3 font-medium">Discount</th>
              <th scope="col" className="px-5 py-3 font-medium">Product</th>
              <th scope="col" className="px-5 py-3 font-medium">Limit</th>
              <th scope="col" className="px-5 py-3 font-medium">Status</th>
              <th scope="col" className="px-5 py-3 font-medium">Expires</th>
            </tr>
          </thead>
          <tbody>
            {data.map((p) => (
              <tr key={p.code} className="border-t border-border">
                <td className="px-5 py-3 font-mono text-xs text-ink">{p.code}</td>
                <td className="px-5 py-3 text-muted-foreground">{p.kind}</td>
                <td className="px-5 py-3 text-muted-foreground">
                  {p.discount_percent
                    ? `${p.discount_percent}%`
                    : p.discount_cents
                      ? `$${(p.discount_cents / 100).toFixed(2)}`
                      : "—"}
                </td>
                <td className="px-5 py-3 text-muted-foreground">{p.product_slug ?? "All"}</td>
                <td className="px-5 py-3 text-muted-foreground">{p.max_redemptions ?? "∞"}</td>
                <td className="px-5 py-3 text-muted-foreground">
                  {p.active ? "Active" : "Inactive"}
                </td>
                <td className="px-5 py-3 text-muted-foreground">
                  {p.expires_at ? p.expires_at.slice(0, 10) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
