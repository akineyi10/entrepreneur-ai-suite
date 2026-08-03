import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/users")({
  component: AdminUsers,
});

function AdminUsers() {
  const { data = [], isLoading, error, refetch } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id,email,full_name,business_name,business_stage,created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });

  if (isLoading) return <LoadingBlock label="Loading members" />;
  if (error) return <ErrorState onRetry={() => void refetch()} />;
  if (data.length === 0)
    return (
      <EmptyState
        title="No members visible"
        description="Member profiles appear here once accounts are created and admin access is granted."
      />
    );

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft">
      <div className="border-b border-border px-5 py-4">
        <h2 className="font-display text-sm font-semibold text-ink">User overview</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">Member profiles</caption>
          <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Name</th>
              <th scope="col" className="px-5 py-3 font-medium">Email</th>
              <th scope="col" className="px-5 py-3 font-medium">Business</th>
              <th scope="col" className="px-5 py-3 font-medium">Stage</th>
              <th scope="col" className="px-5 py-3 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.id} className="border-t border-border">
                <td className="px-5 py-3 font-medium text-ink">{row.full_name ?? "—"}</td>
                <td className="px-5 py-3 text-muted-foreground">{row.email ?? "—"}</td>
                <td className="px-5 py-3 text-muted-foreground">{row.business_name ?? "—"}</td>
                <td className="px-5 py-3 text-muted-foreground">{row.business_stage ?? "—"}</td>
                <td className="px-5 py-3 text-muted-foreground">
                  {new Date(row.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}