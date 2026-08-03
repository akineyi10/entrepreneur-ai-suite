import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Boxes, Clock } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { assetsQuery } from "@/lib/queries/assets";
import { collectionsQuery } from "@/lib/queries/content";
import { useProgress } from "@/lib/queries/user-data";

export const Route = createFileRoute("/_authenticated/collections/")({
  head: () => ({
    meta: [
      { title: "Collections & Bundles — AI Business Hub™" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CollectionsPage,
});

function CollectionsPage() {
  const collections = useQuery(collectionsQuery);
  const assets = useQuery(assetsQuery);
  const { records } = useProgress();

  const completed = new Set(
    records.filter((r) => r.entity_type === "asset" && r.progress >= 100).map((r) => r.entity_id),
  );

  return (
    <AppShell
      title="Collections & bundles"
      description="Curated groups of assets packaged into products and libraries."
    >
      {collections.isLoading || assets.isLoading ? (
        <LoadingBlock label="Loading collections" />
      ) : collections.error ? (
        <ErrorState onRetry={() => void collections.refetch()} />
      ) : (collections.data ?? []).length === 0 ? (
        <EmptyState
          title="No collections yet"
          description="Bundles group vault assets into products. They will appear here once published."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {(collections.data ?? []).map((c) => {
            const total = c.assetIds.length;
            const done = c.assetIds.filter((id) => completed.has(id)).length;
            const pct = total ? Math.round((done / total) * 100) : 0;
            return (
              <article
                key={c.slug}
                className="flex flex-col rounded-2xl border border-border bg-background p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="flex flex-wrap items-center gap-2 text-[0.7rem] text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-1.5 py-0.5 font-medium text-primary">
                    <Boxes className="size-3" aria-hidden="true" />
                    {c.kind}
                  </span>
                  <span className="rounded-md border border-border px-1.5 py-0.5">
                    {total} assets
                  </span>
                  <span className="rounded-md border border-border px-1.5 py-0.5">
                    <Clock className="mr-1 inline size-3" aria-hidden="true" />
                    {c.estimatedTime}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-xl font-semibold text-ink">{c.title}</h2>
                <p className="text-xs text-muted-foreground">{c.subtitle}</p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {c.summary}
                </p>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Your progress</span>
                    <span>{pct}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${c.title} progress`}
                    className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
                  >
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <Button asChild className="mt-5 w-full rounded-xl sm:w-auto">
                  <Link to="/collections/$slug" params={{ slug: c.slug }}>
                    Open collection
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </article>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}