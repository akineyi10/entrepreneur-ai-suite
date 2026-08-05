import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { StatusBadge } from "@/components/vault/StatusBadge";
import { AssetEditorDialog } from "@/components/admin/AssetEditorDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ASSET_STATUSES, ASSET_TYPES, type Asset } from "@/data/assets";
import { difficultyOf } from "@/data/asset-meta";
import { assetsQuery } from "@/lib/queries/assets";
import {
  useDeleteAsset,
  useSetAssetFeatured,
  useSetAssetStatus,
} from "@/lib/queries/asset-admin";
import { collectionsQuery } from "@/lib/queries/content";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/assets")({
  component: AdminAssets,
});

function AdminAssets() {
  const { data = [], isLoading, error, refetch } = useQuery(assetsQuery);
  const collections = useQuery(collectionsQuery);
  const [status, setStatus] = useState<string | null>(null);
  const [type, setType] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Asset | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const setStatusMutation = useSetAssetStatus();
  const setFeatured = useSetAssetFeatured();
  const removeAsset = useDeleteAsset();

  const categories = useMemo(
    () => Array.from(new Set(data.map((a) => a.category))).sort(),
    [data],
  );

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
      if (type && a.type !== type) return false;
      if (!needle) return true;
      return `${a.id} ${a.title} ${a.type} ${a.category} ${a.tags.join(" ")}`
        .toLowerCase()
        .includes(needle);
    });
  }, [data, status, type, q]);

  if (isLoading) return <LoadingBlock label="Loading assets" />;
  if (error) return <ErrorState onRetry={() => void refetch()} />;

  return (
    <>
    <AssetEditorDialog
      open={editorOpen}
      asset={editing}
      categories={categories}
      onOpenChange={(open) => {
        setEditorOpen(open);
        if (!open) setEditing(null);
      }}
    />
    {data.length === 0 ? (
      <EmptyState
        title="No assets yet"
        description="Create the first record or use the import manager to load a batch."
      />
    ) : (
    <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft">
      <div className="border-b border-border px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold text-ink">Asset Manager</h2>
          <div className="flex items-center gap-2">
            <Button asChild size="sm" variant="outline" className="rounded-lg">
              <Link to="/admin/import">Bulk import</Link>
            </Button>
            <Button
              size="sm"
              className="rounded-lg"
              onClick={() => {
                setEditing(null);
                setEditorOpen(true);
              }}
            >
              <Plus className="size-4" aria-hidden="true" />
              New asset
            </Button>
          </div>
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
            <div role="group" aria-label="Asset type" className="mt-3 flex flex-wrap gap-2">
              {[null, ...ASSET_TYPES].map((t) => (
                <button
                  key={t ?? "all-types"}
                  type="button"
                  aria-pressed={type === t}
                  onClick={() => setType(t)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    type === t
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-ink",
                  )}
                >
                  {t ?? "All types"}
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
          Showing {rows.length} of {data.length} records
        </p>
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
              <th scope="col" className="px-5 py-3 font-medium">Difficulty</th>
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
                <td className="px-5 py-3 text-xs text-muted-foreground">{difficultyOf(asset)}</td>
                <td className="px-5 py-3 text-xs text-muted-foreground">
                  {(collectionsByAsset.get(asset.id) ?? ["Unassigned"]).join(", ")}
                </td>
                <td className="px-5 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-lg"
                      disabled={setStatusMutation.isPending}
                      onClick={() =>
                        setStatusMutation.mutate(
                          {
                            id: asset.id,
                            status: asset.status === "Published" ? "Draft" : "Published",
                          },
                          {
                            onSuccess: (next) => toast.success(`${asset.id} → ${next}`),
                            onError: (e) =>
                              toast.error("Update failed", { description: (e as Error).message }),
                          },
                        )
                      }
                    >
                      {asset.status === "Published" ? "Unpublish" : "Publish"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-lg"
                      onClick={() => {
                        setEditing(asset);
                        setEditorOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-lg"
                      aria-pressed={asset.featured ?? false}
                      aria-label={asset.featured ? "Unfeature asset" : "Feature asset"}
                      onClick={() =>
                        setFeatured.mutate(
                          { id: asset.id, featured: !asset.featured },
                          {
                            onError: (e) =>
                              toast.error("Update failed", { description: (e as Error).message }),
                          },
                        )
                      }
                    >
                      <Star
                        className={cn("size-4", asset.featured && "fill-primary text-primary")}
                        aria-hidden="true"
                      />
                    </Button>
                    <Button asChild size="sm" variant="ghost" className="rounded-lg">
                      <Link to="/vault/$assetId" params={{ assetId: asset.id }}>
                        View
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-lg text-destructive"
                      aria-label={`Delete ${asset.id}`}
                      onClick={() => {
                        if (!window.confirm(`Delete ${asset.id}? This cannot be undone.`)) return;
                        removeAsset.mutate(asset.id, {
                          onSuccess: () => toast.success(`${asset.id} deleted`),
                          onError: (e) =>
                            toast.error("Delete failed", { description: (e as Error).message }),
                        });
                      }}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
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
    )}
    </>
  );
}