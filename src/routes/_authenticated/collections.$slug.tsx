import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Clock } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { AssetCard } from "@/components/vault/AssetCard";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { estimatedMinutes } from "@/data/asset-meta";
import { assetsQuery } from "@/lib/queries/assets";
import { collectionsQuery } from "@/lib/queries/content";
import { useFavorites, useProgress } from "@/lib/queries/user-data";

export const Route = createFileRoute("/_authenticated/collections/$slug")({
  head: () => ({
    meta: [
      { title: "Collection — AI Business Hub™" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CollectionDetail,
});

function CollectionDetail() {
  const { slug } = Route.useParams();
  const collections = useQuery(collectionsQuery);
  const assets = useQuery(assetsQuery);
  const { ids: favorites, toggle } = useFavorites();
  const { records } = useProgress();

  if (collections.isLoading || assets.isLoading) return <LoadingBlock label="Loading collection" />;
  if (collections.error || assets.error)
    return (
      <AppShell title="Collection" description="Something went wrong.">
        <ErrorState onRetry={() => void collections.refetch()} />
      </AppShell>
    );

  const collection = (collections.data ?? []).find((c) => c.slug === slug);
  if (!collection)
    return (
      <AppShell title="Collection not found" description="That collection is not published.">
        <Button asChild className="rounded-xl">
          <Link to="/collections">Back to collections</Link>
        </Button>
      </AppShell>
    );

  const pool = assets.data ?? [];
  const items = collection.assetIds
    .map((id) => pool.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const completedIds = new Set(
    records.filter((r) => r.entity_type === "asset" && r.progress >= 100).map((r) => r.entity_id),
  );
  const done = items.filter((a) => completedIds.has(a.id)).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;
  const minutes = items.reduce((sum, a) => sum + estimatedMinutes(a), 0);
  const timeLabel = minutes >= 60 ? `${Math.round(minutes / 60)}h` : `${minutes} min`;

  return (
    <AppShell title={collection.title} description={collection.subtitle}>
      <Link
        to="/collections"
        className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All collections
      </Link>

      <section className="mt-5 rounded-2xl border border-border bg-background p-6 shadow-soft">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-md bg-primary/10 px-2 py-1 font-medium text-primary">
            {collection.kind}
          </span>
          <span className="rounded-md border border-border px-2 py-1">{items.length} assets</span>
          <span className="rounded-md border border-border px-2 py-1">
            <Clock className="mr-1 inline size-3" aria-hidden="true" />
            {timeLabel} estimated
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{collection.summary}</p>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {done} of {items.length} assets completed
            </span>
            <span>{pct}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Collection progress"
            className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </section>

      <h2 className="mt-8 font-display text-lg font-semibold text-ink">Included assets</h2>
      {items.length === 0 ? (
        <EmptyState
          title="No assets assigned yet"
          description="Assets added to this collection will appear here."
        />
      ) : (
        <div className="mt-4 grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {items.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              pool={pool}
              favorite={favorites.includes(asset.id)}
              onToggleFavorite={(id) =>
                toggle.mutate(id, {
                  onSuccess: (added) =>
                    toast.success(added ? "Added to favorites" : "Removed from favorites"),
                })
              }
            />
          ))}
        </div>
      )}
    </AppShell>
  );
}