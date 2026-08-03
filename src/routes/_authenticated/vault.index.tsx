import { useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { AssetCard } from "@/components/vault/AssetCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ASSET_STATUSES,
  ASSET_TYPES,
  assets,
  type AssetStatus,
  type AssetType,
} from "@/data/assets";
import { useFavorites } from "@/lib/queries/user-data";
import { cn } from "@/lib/utils";

const title = "Master Asset Vault — AI Business Hub™";
const description =
  "Search and filter every AI Business Hub asset: frameworks, worksheets, prompts, diagrams, and templates in one vault.";

interface VaultSearch {
  q: string | undefined;
  type: string | undefined;
  status: string | undefined;
  category: string | undefined;
  view: string | undefined;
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

const categories = Array.from(new Set(assets.map((a) => a.category))).sort();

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
  const navigate = useNavigate({ from: "/vault" });
  const { ids: favorites, toggle } = useFavorites();

  const setSearch = (next: Partial<VaultSearch>) => {
    void navigate({ search: (prev: VaultSearch) => ({ ...prev, ...next }), replace: true });
  };

  const q = search.q ?? "";
  const onlyFavorites = search.view === "favorites";

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return assets.filter((a) => {
      if (search.type && a.type !== (search.type as AssetType)) return false;
      if (search.status && a.status !== (search.status as AssetStatus)) return false;
      if (search.category && a.category !== search.category) return false;
      if (onlyFavorites && !favorites.includes(a.id)) return false;
      if (!needle) return true;
      return [a.id, a.title, a.subtitle, a.summary, a.category, ...a.tags]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [q, search.type, search.status, search.category, onlyFavorites, favorites]);

  const hasFilters =
    Boolean(q || search.type || search.status || search.category) || onlyFavorites;

  return (
    <AppShell
      title="Master Asset Vault"
      description={`${assets.length} demo assets across frameworks, worksheets, prompts, diagrams, and templates.`}
      actions={
        <Button variant="outline" asChild className="hidden rounded-xl sm:inline-flex">
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      }
    >
      <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
        <span className="size-1.5 rounded-full bg-sky" aria-hidden="true" />
        Demo data
      </p>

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
                  {t}
                </FilterChip>
              ))}
            </div>
          </div>

          <div>
            <p id="status-label" className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Status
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
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            className="mt-4 rounded-xl"
            onClick={() =>
              setSearch({ q: undefined, type: undefined, status: undefined, category: undefined, view: undefined })
            }
          >
            <X className="size-4" aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </section>

      <p aria-live="polite" className="mt-6 text-sm text-muted-foreground">
        Showing {results.length} of {assets.length} assets
      </p>

      {results.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-background p-12 text-center">
          <p className="font-display text-base font-semibold text-ink">No assets match those filters</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Try a different keyword or clear the filters to see the full vault.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {results.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              favorite={favorites.includes(asset.id)}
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