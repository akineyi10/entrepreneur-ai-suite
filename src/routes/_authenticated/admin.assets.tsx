import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { assetsQuery } from "@/lib/queries/assets";

export const Route = createFileRoute("/_authenticated/admin/assets")({
  component: AdminAssets,
});

function AdminAssets() {
  const { data = [], isLoading, error, refetch } = useQuery(assetsQuery);

  if (isLoading) return <LoadingBlock label="Loading assets" />;
  if (error) return <ErrorState onRetry={() => void refetch()} />;
  if (data.length === 0)
    return (
      <EmptyState
        title="No assets yet"
        description="Assets ingested into the Master Asset Library will appear here for review and editing."
      />
    );

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 className="font-display text-sm font-semibold text-ink">Asset management</h2>
        <p className="text-xs text-muted-foreground">Editing tools arrive with the ingestion sprint.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">All assets in the Master Asset Vault</caption>
          <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">ID</th>
              <th scope="col" className="px-5 py-3 font-medium">Title</th>
              <th scope="col" className="px-5 py-3 font-medium">Type</th>
              <th scope="col" className="px-5 py-3 font-medium">Status</th>
              <th scope="col" className="px-5 py-3 font-medium">Version</th>
            </tr>
          </thead>
          <tbody>
            {data.map((asset) => (
              <tr key={asset.id} className="border-t border-border">
                <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{asset.id}</td>
                <td className="px-5 py-3 font-medium text-ink">{asset.title}</td>
                <td className="px-5 py-3 text-muted-foreground">{asset.type}</td>
                <td className="px-5 py-3 text-muted-foreground">{asset.status}</td>
                <td className="px-5 py-3 text-muted-foreground">{asset.version}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}