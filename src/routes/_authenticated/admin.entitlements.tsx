import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";

export const Route = createFileRoute("/_authenticated/admin/entitlements")({
  component: AdminEntitlements,
});

interface Row {
  user_id: string;
  product_slug: string;
  status: string;
  source: string;
  acquired_version: string;
  created_at: string;
}

function AdminEntitlements() {
  const { data = [], isLoading, error, refetch } = useQuery({
    queryKey: ["admin", "entitlements"],
    queryFn: async (): Promise<Row[]> => {
      const { data, error } = await supabase
        .from("entitlements")
        .select("user_id,product_slug,status,source,acquired_version,created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });

  if (isLoading) return <LoadingBlock label="Loading entitlements" />;
  if (error) return <ErrorState onRetry={() => void refetch()} />;
  if (data.length === 0)
    return (
      <EmptyState
        title="No customer entitlements yet"
        description="Entitlements appear here once members claim or purchase a product."
      />
    );

  return (
    <section
      aria-labelledby="admin-entitlements"
      className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft"
    >
      <div className="border-b border-border px-5 py-4">
        <h2 id="admin-entitlements" className="font-display text-sm font-semibold text-ink">
          Customer entitlements
        </h2>
        <p className="text-xs text-muted-foreground">Latest {data.length} records</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">Customer entitlements</caption>
          <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Member</th>
              <th scope="col" className="px-5 py-3 font-medium">Product</th>
              <th scope="col" className="px-5 py-3 font-medium">Status</th>
              <th scope="col" className="px-5 py-3 font-medium">Source</th>
              <th scope="col" className="px-5 py-3 font-medium">Version</th>
              <th scope="col" className="px-5 py-3 font-medium">Granted</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={`${r.user_id}-${r.product_slug}`} className="border-t border-border">
                <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                  {r.user_id.slice(0, 8)}…
                </td>
                <td className="px-5 py-3 font-medium text-ink">{r.product_slug}</td>
                <td className="px-5 py-3 text-muted-foreground">{r.status}</td>
                <td className="px-5 py-3 text-muted-foreground">{r.source}</td>
                <td className="px-5 py-3 text-muted-foreground">v{r.acquired_version}</td>
                <td className="px-5 py-3 text-muted-foreground">{r.created_at.slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}