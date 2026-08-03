import { Link } from "@tanstack/react-router";
import { ASSET_TYPES, type Asset } from "@/data/assets";
import { difficultyOf, estimatedTime, relatedGraph } from "@/data/asset-meta";

export function KnowledgeGraph({ asset }: { asset: Asset }) {
  const groups = relatedGraph(asset);
  const populated = ASSET_TYPES.filter((t) => groups[t].length > 0);

  if (populated.length === 0) return null;

  return (
    <section
      aria-labelledby="knowledge-graph-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="knowledge-graph-heading" className="text-lg font-semibold text-ink">
          Knowledge graph
        </h2>
        <span className="rounded-full border border-border px-2 py-1 text-xs text-muted-foreground">
          Demo data
        </span>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Assets connected to {asset.title}, grouped by type.
      </p>

      <div className="mt-5 space-y-6">
        {populated.map((type) => (
          <div key={type}>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {type}s
            </h3>
            <ul className="mt-3 grid gap-3 md:grid-cols-2">
              {groups[type].map((r) => (
                <li key={r.id}>
                  <Link
                    to="/vault/$assetId"
                    params={{ assetId: r.id }}
                    className="flex h-full flex-col rounded-xl border border-border p-4 transition-colors hover:border-primary/40 hover:bg-muted/50"
                  >
                    <span className="flex flex-wrap items-center gap-2 text-[0.7rem] text-muted-foreground">
                      <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono">{r.id}</span>
                      <span className="rounded-md bg-primary/10 px-1.5 py-0.5 font-medium text-primary">
                        {r.type}
                      </span>
                      <span>{difficultyOf(r)}</span>
                      <span>· {estimatedTime(r)}</span>
                    </span>
                    <span className="mt-2 text-sm font-semibold text-ink">{r.title}</span>
                    <span className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {r.summary}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}