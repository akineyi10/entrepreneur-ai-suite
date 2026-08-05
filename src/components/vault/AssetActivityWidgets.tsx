import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { AssetShelf } from "@/components/vault/AssetShelf";
import { assetsQuery } from "@/lib/queries/assets";
import { useFavorites, useProgress, useRecentlyViewed } from "@/lib/queries/user-data";
import {
  completedAssetIds,
  progressStateOf,
  recommendFromActivity,
  sortAssets,
} from "@/lib/content/asset-experience";

/**
 * Member activity widgets — Continue, Favorites, Recently viewed, Recommended
 * and New releases. All driven by the shared asset pool, so newly imported
 * assets appear automatically.
 */
export function AssetActivityWidgets({ limit = 4 }: { limit?: number }) {
  const assets = useQuery(assetsQuery);
  const { ids: favorites } = useFavorites();
  const { items: recent } = useRecentlyViewed();
  const { records } = useProgress();

  const pool = assets.data ?? [];
  const byId = new Map(pool.map((a) => [a.id, a]));
  const completed = completedAssetIds(records);

  const inProgress = pool
    .filter((a) => progressStateOf(records, a.id) === "in_progress")
    .slice(0, limit);
  const favoriteAssets = favorites.map((id) => byId.get(id)).filter(Boolean).slice(0, limit) as typeof pool;
  const recentAssets = recent.map((r) => byId.get(r.asset_id)).filter(Boolean).slice(0, limit) as typeof pool;
  const recommended = recommendFromActivity(
    { pool, favorites, recentIds: recent.map((r) => r.asset_id), progress: records },
    limit,
  );
  const newest = sortAssets(pool, "newest").slice(0, limit);

  const browse = (
    <Button variant="outline" asChild className="rounded-xl">
      <Link to="/vault">Browse the vault</Link>
    </Button>
  );

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <AssetShelf
        id="continue-learning"
        title="Continue where you left off"
        items={inProgress}
        completedIds={completed}
        surface="dashboard-continue"
        emptyTitle="Nothing in progress"
        emptyDescription="Open an asset and mark it as in progress to keep a running list here."
        emptyAction={browse}
      />
      <AssetShelf
        id="dashboard-recommended"
        title="Recommended for you"
        description="Based on your favorites, recent activity and asset relationships."
        items={recommended}
        completedIds={completed}
        surface="dashboard-recommended"
        emptyTitle="No recommendations yet"
        emptyDescription="Favorite or open a couple of assets and we will suggest the natural next steps."
        emptyAction={browse}
      />
      <AssetShelf
        id="dashboard-favorites"
        title="Favorites"
        items={favoriteAssets}
        completedIds={completed}
        surface="dashboard-favorites"
        emptyTitle="No favorites saved"
        emptyDescription="Star any asset in the vault to pin it to your dashboard."
        emptyAction={browse}
      />
      <AssetShelf
        id="dashboard-recent"
        title="Recently viewed"
        items={recentAssets}
        completedIds={completed}
        surface="dashboard-recent"
        emptyTitle="Nothing viewed yet"
        emptyDescription="Assets you open appear here so you can jump straight back in."
        emptyAction={browse}
      />
      <AssetShelf
        id="dashboard-new-releases"
        title="New releases"
        description="The latest assets published to the vault."
        items={newest}
        completedIds={completed}
        surface="dashboard-new"
        className="xl:col-span-2"
        columns={3}
        emptyTitle="No published assets yet"
        emptyDescription="Newly published assets will show up here automatically."
        emptyAction={browse}
      />
    </div>
  );
}
