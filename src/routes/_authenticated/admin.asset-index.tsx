import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle } from "lucide-react";
import { MetricCard, Panel } from "@/components/admin/OpsPrimitives";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { StatusBadge } from "@/components/vault/StatusBadge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { difficultyOf, estimatedTime } from "@/data/asset-meta";
import { assetsQuery } from "@/lib/queries/assets";
import { collectionsQuery } from "@/lib/queries/content";
import { ID_PREFIXES, missingMetadata, prefixOf } from "@/lib/content/asset-index";

export const Route = createFileRoute("/_authenticated/admin/asset-index")({
  head: () => ({
    meta: [
      { title: "Master Asset Index — Internal Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AssetIndexPage,
});

function AssetIndexPage() {
  const { data = [], isLoading, error, refetch } = useQuery(assetsQuery);
  const collections = useQuery(collectionsQuery);
  const [q, setQ] = useState("");
  const [prefix, setPrefix] = useState<string>("");

  const collectionOf = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of collections.data ?? []) {
      for (const id of c.assetIds) if (!map.has(id)) map.set(id, c.title);
    }
    return map;
  }, [collections.data]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return data
      .filter((a) => (prefix ? prefixOf(a.id) === prefix : true))
      .filter((a) =>
        needle
          ? `${a.id} ${a.title} ${a.category} ${a.tags.join(" ")}`.toLowerCase().includes(needle)
          : true,
      )
      .sort((a, b) => a.id.localeCompare(b.id));
  }, [data, q, prefix]);

  const incomplete = useMemo(
    () => data.map((a) => ({ asset: a, gaps: missingMetadata(a) })).filter((r) => r.gaps.length > 0),
    [data],
  );

  const recent = useMemo(
    () => [...data].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 8),
    [data],
  );

  if (isLoading) return <LoadingBlock label="Loading the asset index" />;
  if (error) return <ErrorState onRetry={() => void refetch()} />;

  const published = data.filter((a) => a.status === "Published").length;
  const linked = data.filter((a) => a.related.length > 0).length;

  return (
    <div className="space-y-5">
      <section aria-label="Index statistics" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Indexed assets" value={data.length} hint="Permanent IDs in the index" />
        <MetricCard label="Published" value={published} hint="Live for members" />
        <MetricCard label="With relationships" value={linked} hint="Linked to other assets" />
        <MetricCard
          label="Metadata warnings"
          value={incomplete.length}
          hint="Records missing required fields"
        />
      </section>

      <Panel
        title="Master Asset Index"
        description="Every asset with its permanent ID, collection, workflow state and relationships."
        source="live"
      >
        <div className="grid gap-4 md:grid-cols-[minmax(0,280px)_1fr]">
          <div>
            <Label htmlFor="index-search" className="text-xs text-muted-foreground">
              Search the index
            </Label>
            <Input
              id="index-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ID, title, category, tag"
              className="mt-1 rounded-xl"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              ID prefix
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {["", ...Object.keys(ID_PREFIXES)].map((p) => (
                <button
                  key={p || "all"}
                  type="button"
                  aria-pressed={prefix === p}
                  onClick={() => setPrefix(p)}
                  className={
                    prefix === p
                      ? "rounded-full border border-primary bg-primary px-3 py-1 text-xs font-medium text-primary-foreground"
                      : "rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-ink"
                  }
                >
                  {p ? `${p}- ${ID_PREFIXES[p as keyof typeof ID_PREFIXES].label}` : "All"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
          Showing {rows.length} of {data.length} indexed assets
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <caption className="sr-only">Master Asset Index</caption>
            <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">ID</th>
                <th scope="col" className="px-4 py-3 font-medium">Title</th>
                <th scope="col" className="px-4 py-3 font-medium">Category</th>
                <th scope="col" className="px-4 py-3 font-medium">Collection</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 font-medium">Version</th>
                <th scope="col" className="px-4 py-3 font-medium">Effort</th>
                <th scope="col" className="px-4 py-3 font-medium">Links</th>
                <th scope="col" className="px-4 py-3 font-medium">Published</th>
                <th scope="col" className="px-4 py-3 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="border-t border-border">
                  <td className="px-4 py-3 font-mono text-xs">
                    <Link
                      to="/vault/$assetId"
                      params={{ assetId: a.id }}
                      className="text-primary hover:underline"
                    >
                      {a.id}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-medium text-ink">{a.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">{a.category}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {collectionOf.get(a.id) ?? "Unassigned"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">v{a.version}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {difficultyOf(a)} · {estimatedTime(a)}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{a.related.length}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{a.publishedAt ?? "—"}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{a.updatedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              No indexed assets match those filters.
            </p>
          )}
        </div>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel
          title="Missing metadata warnings"
          description="Records that need attention before publishing."
          source="live"
        >
          {incomplete.length === 0 ? (
            <p className="text-sm text-muted-foreground">Every indexed asset has complete metadata.</p>
          ) : (
            <ul className="space-y-2">
              {incomplete.slice(0, 12).map(({ asset, gaps }) => (
                <li
                  key={asset.id}
                  className="flex items-start gap-3 rounded-xl border border-border p-3"
                >
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                  <div className="min-w-0">
                    <Link
                      to="/vault/$assetId"
                      params={{ assetId: asset.id }}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      {asset.id} · {asset.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">Missing: {gaps.join(", ")}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent updates" description="Latest edits across the index." source="live">
          <ul className="space-y-2">
            {recent.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"
              >
                <Link
                  to="/vault/$assetId"
                  params={{ assetId: a.id }}
                  className="min-w-0 truncate text-sm text-primary hover:underline"
                >
                  {a.id} · {a.title}
                </Link>
                <span className="shrink-0 text-xs text-muted-foreground">{a.updatedAt}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
