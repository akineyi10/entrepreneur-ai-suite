import { useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { AssetCard } from "@/components/vault/AssetCard";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ASSET_STATUSES,
  ASSET_TYPES,
  ASSET_TYPE_LABELS,
  type AssetStatus,
  type AssetType,
} from "@/data/assets";
import { DIFFICULTIES, difficultyOf } from "@/data/asset-meta";
import { assetsQuery } from "@/lib/queries/assets";
import { collectionsQuery } from "@/lib/queries/content";
import { useFavorites, useProgress } from "@/lib/queries/user-data";
import {
  ASSET_SORTS,
  completedAssetIds,
  isAssetSort,
  sortAssets,
  type AssetSort,
} from "@/lib/content/asset-experience";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const title = "Master Asset Vault — AI Business Hub™";
const description =
  "Search and filter every AI Business Hub asset: frameworks, worksheets, prompts, diagrams, and templates in one vault.";

interface VaultSearch {
  q?: string | undefined;
  type?: string | undefined;
  status?: string | undefined;
  category?: string | undefined;
  view?: string | undefined;
  difficulty?: string | undefined;
  collection?: string | undefined;
  tag?: string | undefined;
  sort?: AssetSort | undefined;
  featured?: string | undefined;
}

export const Route = createFileRoute("/_authenticated/vault/")({
  validateSearch: (search: Record<string, unknown>): VaultSearch => {
    const str = (k: string) => (typeof search[k] === "string" ? (search[k] as string) : undefined);
    return {
      q: str("q"),
      type: str("type"),
      status: str("status"),
      category: str("category"),
      view: str("view"),
      difficulty: str("difficulty"),
      collection: str("collection"),
      tag: str("tag"),
      sort: isAssetSort(search['sort']) ? search['sort'] : undefined,
      featured: str("featured"),
    };
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VaultPage,
});

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-muted-foreground hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

function VaultPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/vault/" });
  const { ids: favorites, toggle } = useFavorites();
  const { records } = useProgress();
  const completed = useMemo(() => completedAssetIds(records), [records]);
  const sort: AssetSort = search.sort ?? "recommended";
  const assetsResult = useQuery(assetsQuery);
  const collectionsResult = useQuery(collectionsQuery);
  const assets = useMemo(() => assetsResult.data ?? [], [assetsResult.data]);
  const collections = collectionsResult.data ?? [];

  const categories = useMemo(
    () => Array.from(new Set(assets.map((a) => a.category))).sort(),
    [assets],
  );
  const tags = useMemo(
    () =>
      Array.from(new Set(assets.flatMap((a) => a.tags)))
        .sort()
        .slice(0, 24),
    [assets],
  );

  const setSearch = (next: Partial<VaultSearch>) => {
    void navigate({ search: (prev: VaultSearch) => ({ ...prev, ...next }), replace: true });
  };

  const q = search.q ?? "";
  const onlyFavorites = search.view === "favorites";

  const collectionIds = useMemo(() => {
    if (!search.collection) return null;
    const found = collections.find((c) => c.slug === search.collection);
    return found ? new Set(found.assetIds) : new Set<string>();
  }, [collections, search.collection]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = assets.filter((a) => {
      if (search.type && a.type !== (search.type as AssetType)) return false;
      if (search.status && a.status !== (search.status as AssetStatus)) return false;
      if (search.category && a.category !== search.category) return false;
      if (search.difficulty && difficultyOf(a) !== search.difficulty) return false;
      if (search.tag && !a.tags.includes(search.tag)) return false;
      if (collectionIds && !collectionIds.has(a.id)) return false;
      if (onlyFavorites && !favorites.includes(a.id)) return false;
      if (search.featured === "1" && !a.featured) return false;
      if (!needle) return true;
      return [a.id, a.title, a.subtitle, a.summary, a.category, a.type, ...a.tags]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
    return sortAssets(filtered, sort);
  }, [
    assets,
    q,
    search.type,
    search.status,
    search.category,
    search.difficulty,
    search.tag,
    collectionIds,
    onlyFavorites,
    favorites,
    search.featured,
    sort,
  ]);

  const hasFilters =
    Boolean(
      q ||
        search.type ||
        search.status ||
        search.category ||
        search.difficulty ||
        search.tag ||
        search.collection ||
        search.featured ||
        search.sort,
    ) || onlyFavorites;

  return (
    <AppShell
      title="Master Asset Vault"
      description={`${assets.length} assets across frameworks, worksheets, prompts, templates, diagrams, dashboards, and case studies.`}
      actions={
        <Button variant="outline" asChild className="hidden rounded-xl sm:inline-flex">
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      }
    >
      <section aria-labelledby="filters-heading" className="rounded-2xl border border-border bg-background p-5 shadow-soft">
        <h2 id="filters-heading" className="sr-only">
          Search and filter assets
        </h2>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Label htmlFor="vault-search" className="sr-only">
            Search assets
          </Label>
          <Input
            id="vault-search"
            type="search"
            value={q}
            placeholder="Search by title, ID, tag, or keyword"
            onChange={(e) => setSearch({ q: e.target.value || undefined })}
            onBlur={() => q.trim() && track("search", { query: q.trim(), surface: "vault" })}
            className="h-11 rounded-xl pl-10"
          />
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <p id="type-label" className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Type
            </p>
            <div role="group" aria-labelledby="type-label" className="flex flex-wrap gap-2">
              <FilterChip active={!search.type} onClick={() => setSearch({ type: undefined })}>
                All
              </FilterChip>
              {ASSET_TYPES.map((t) => (
                <FilterChip
                  key={t}
                  active={search.type === t}
                  onClick={() => setSearch({ type: search.type === t ? undefined : t })}
                >
                  {ASSET_TYPE_LABELS[t]}
                </FilterChip>
              ))}
            </div>
          </div>

          <div>
            <p id="status-label" className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Workflow status
            </p>
            <div role="group" aria-labelledby="status-label" className="flex flex-wrap gap-2">
              <FilterChip active={!search.status} onClick={() => setSearch({ status: undefined })}>
                Any
              </FilterChip>
              {ASSET_STATUSES.map((s) => (
                <FilterChip
                  key={s}
                  active={search.status === s}
                  onClick={() => setSearch({ status: search.status === s ? undefined : s })}
                >
                  {s}
                </FilterChip>
              ))}
            </div>
          </div>

          <div>
            <p id="collection-label" className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Collection
            </p>
            <div role="group" aria-labelledby="collection-label" className="flex flex-wrap gap-2">
              <FilterChip active={!search.collection} onClick={() => setSearch({ collection: undefined })}>
                All
              </FilterChip>
              {collections.map((c) => (
                <FilterChip
                  key={c.slug}
                  active={search.collection === c.slug}
                  onClick={() =>
                    setSearch({ collection: search.collection === c.slug ? undefined : c.slug })
                  }
                >
                  {c.title}
                </FilterChip>
              ))}
            </div>
          </div>

          <div>
            <p id="difficulty-label" className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Difficulty
            </p>
            <div role="group" aria-labelledby="difficulty-label" className="flex flex-wrap gap-2">
              <FilterChip active={!search.difficulty} onClick={() => setSearch({ difficulty: undefined })}>
                Any
              </FilterChip>
              {DIFFICULTIES.map((d) => (
                <FilterChip
                  key={d}
                  active={search.difficulty === d}
                  onClick={() => setSearch({ difficulty: search.difficulty === d ? undefined : d })}
                >
                  {d}
                </FilterChip>
              ))}
            </div>
          </div>

          <div>
            <p id="category-label" className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Category
            </p>
            <div role="group" aria-labelledby="category-label" className="flex flex-wrap gap-2">
              <FilterChip active={!search.category} onClick={() => setSearch({ category: undefined })}>
                All
              </FilterChip>
              {categories.map((c) => (
                <FilterChip
                  key={c}
                  active={search.category === c}
                  onClick={() => setSearch({ category: search.category === c ? undefined : c })}
                >
                  {c}
                </FilterChip>
              ))}
              <FilterChip
                active={onlyFavorites}
                onClick={() => setSearch({ view: onlyFavorites ? undefined : "favorites" })}
              >
                Favorites only
              </FilterChip>
            </div>
          </div>

          {tags.length > 0 && (
            <div>
              <p id="tag-label" className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Tags
              </p>
              <div role="group" aria-labelledby="tag-label" className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <FilterChip
                    key={t}
                    active={search.tag === t}
                    onClick={() => setSearch({ tag: search.tag === t ? undefined : t })}
                  >
                    {t}
                  </FilterChip>
                ))}
              </div>
            </div>
          )}
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            className="mt-4 rounded-xl"
            onClick={() =>
              setSearch({
                q: undefined,
                type: undefined,
                status: undefined,
                category: undefined,
                view: undefined,
                difficulty: undefined,
                collection: undefined,
                tag: undefined,
                featured: undefined,
                sort: undefined,
              })
            }
          >
            <X className="size-4" aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <FilterChip
            active={search.featured === "1"}
            onClick={() => setSearch({ featured: search.featured === "1" ? undefined : "1" })}
          >
            Featured only
          </FilterChip>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="vault-sort" className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Sort
          </Label>
          <select
            id="vault-sort"
            value={sort}
            onChange={(e) => setSearch({ sort: isAssetSort(e.target.value) ? e.target.value : undefined })}
            className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-ink"
          >
            {Object.entries(ASSET_SORTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p aria-live="polite" className="mt-4 text-sm text-muted-foreground">
        Showing {results.length} of {assets.length} assets
      </p>

      {assetsResult.error && assets.length > 0 && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground"
        >
          We couldn&apos;t refresh the vault just now — showing the assets we already loaded.{" "}
          <button
            type="button"
            className="font-semibold text-primary underline underline-offset-4"
            onClick={() => void assetsResult.refetch()}
          >
            Try again
          </button>
        </div>
      )}

      {assetsResult.isLoading ? (
        <LoadingBlock label="Loading the vault" />
      ) : assetsResult.error && assets.length === 0 ? (
        <ErrorState
          onRetry={() => void assetsResult.refetch()}
          action={
            <Button variant="ghost" asChild className="rounded-xl">
              <Link to="/dashboard">Back to dashboard</Link>
            </Button>
          }
        />
      ) : assets.length === 0 ? (
        <EmptyState
          title="No assets published yet"
          description="The vault is ready but nothing has been published. Publish approved assets or bulk import a collection to fill it."
          action={
            <>
              <Button asChild className="rounded-xl">
                <Link to="/admin/import">Import assets</Link>
              </Button>
              <Button variant="outline" asChild className="ml-3 rounded-xl">
                <Link to="/admin/publishing">Review publishing queue</Link>
              </Button>
            </>
          }
        />
      ) : results.length === 0 ? (
        <EmptyState
          title="No assets match those filters"
          description="Try a different keyword or clear the filters to see the full vault."
          action={
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() =>
                setSearch({
                  q: undefined,
                  type: undefined,
                  status: undefined,
                  category: undefined,
                  view: undefined,
                  difficulty: undefined,
                  collection: undefined,
                  tag: undefined,
                  featured: undefined,
                  sort: undefined,
                })
              }
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="mt-4 grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {results.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              pool={assets}
              favorite={favorites.includes(asset.id)}
              completed={completed.has(asset.id)}
              onToggleFavorite={(id) => {
                toggle.mutate(id, {
                  onSuccess: (added) =>
                    toast.success(added ? "Added to favorites" : "Removed from favorites"),
                  onError: (err) =>
                    toast.error("Could not update favorites", { description: (err as Error).message }),
                });
              }}
            />
          ))}
        </div>
      )}
    </AppShell>
  );
}