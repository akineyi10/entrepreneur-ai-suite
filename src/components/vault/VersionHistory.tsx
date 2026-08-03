import { useQuery } from "@tanstack/react-query";
import { History } from "lucide-react";
import { assetVersionsQuery } from "@/lib/queries/content";
import { LoadingBlock } from "@/components/state/DataStates";

export function VersionHistory({ assetId }: { assetId: string }) {
  const { data = [], isLoading, error } = useQuery(assetVersionsQuery(assetId));

  return (
    <section
      aria-labelledby="version-history-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <div className="flex items-center gap-2">
        <History className="size-4 text-primary" aria-hidden="true" />
        <h2 id="version-history-heading" className="text-lg font-semibold text-ink">
          Version history
        </h2>
      </div>

      {isLoading ? (
        <LoadingBlock label="Loading version history" />
      ) : error ? (
        <p className="mt-3 text-sm text-muted-foreground">Version history is unavailable right now.</p>
      ) : data.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          No recorded revisions yet for this asset.
        </p>
      ) : (
        <ol className="mt-4 space-y-4 border-l border-border pl-5">
          {data.map((v) => (
            <li key={v.version} className="relative">
              <span
                className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full bg-primary"
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-xs font-semibold text-primary">
                  v{v.version}
                </span>
                <span className="text-xs text-muted-foreground">{v.releasedOn}</span>
                <span className="text-xs text-muted-foreground">· {v.author}</span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{v.changeSummary}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}