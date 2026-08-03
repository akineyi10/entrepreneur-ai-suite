import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { StatusBadge } from "@/components/vault/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ASSET_STATUSES } from "@/data/assets";
import { assetsQuery } from "@/lib/queries/assets";
import { collectionsQuery } from "@/lib/queries/content";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/assets")({
  component: AdminAssets,
});

function AdminAssets() {
  const { data = [], isLoading, error, refetch } = useQuery(assetsQuery);
  const collections = useQuery(collectionsQuery);
  const [status, setStatus] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const collectionsByAsset = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const c of collections.data ?? []) {
      for (const id of c.assetIds) map.set(id, [...(map.get(id) ?? []), c.title]);
    }
    return map;
  }, [collections.data]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return data.filter((a) => {
      if (status && a.status !== status) return false;
      if (!needle) return true;
      return `${a.id} ${a.title} ${a.type} ${a.category}`.toLowerCase().includes(needle);
    });
  }, [data, status, q]);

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
      <div className="border-b border-border px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold text-ink">Content manager</h2>
          <p className="text-xs text-muted-foreground">
            Publish actions are demo-only until the ingestion sprint.
          </p>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,280px)_1fr]">
          <div>
            <Label htmlFor="admin-asset-search" className="text-xs text-muted-foreground">
              Search assets
            </Label>
            <Input
              id="admin-asset-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ID, title, type, category"
              className="mt-1 rounded-xl"
            />
          </div>
          <div>
            <p
              id="admin-status-label"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
            >
              Workflow state
            </p>
            <div role="group" aria-labelledby="admin-status-label" className="mt-2 flex flex-wrap gap-2">
              {[null, ...ASSET_STATUSES].map((s) => (
                <button
                  key={s ?? "all"}
                  type="button"
                  aria-pressed={status === s}
                  onClick={() => setStatus(s)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    status === s
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-ink",
                  )}
                >
                  {s ?? "All"}
                </button>
              ))}
            </div>
          </div>
        </div>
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
              <th scope="col" className="px-5 py-3 font-medium">Collections</th>
              <th scope="col" className="px-5 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((asset) => (
              <tr key={asset.id} className="border-t border-border">
                <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{asset.id}</td>
                <td className="px-5 py-3 font-medium text-ink">{asset.title}</td>
                <td className="px-5 py-3 text-muted-foreground">{asset.type}</td>
                <td className="px-5 py-3">
                  <StatusBadge status={asset.status} />
                </td>
                <td className="px-5 py-3 text-muted-foreground">{asset.version}</td>
                <td className="px-5 py-3 text-xs text-muted-foreground">
                  {(collectionsByAsset.get(asset.id) ?? ["Unassigned"]).join(", ")}
                </td>
                <td className="px-5 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-lg"
                      onClick={() =>
                        toast.success(
                          asset.status === "Published"
                            ? `${asset.id} unpublished`
                            : `${asset.id} published`,
                          { description: "Demo action — workflow writes are not connected yet." },
                        )
                      }
                    >
                      {asset.status === "Published" ? "Unpublish" : "Publish"}
                    </Button>
                    <Button asChild size="sm" variant="ghost" className="rounded-lg">
                      <Link to="/vault/$assetId" params={{ assetId: asset.id }}>
                        Versions
                      </Link>
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground">
            No assets match those filters.
          </p>
        )}
      </div>
    </section>
  );
}