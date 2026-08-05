import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, LoadingBlock } from "@/components/state/DataStates";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/vault/StatusBadge";
import { Highlight } from "@/components/vault/Highlight";
import { assetMetaLine, readingTime } from "@/lib/content/asset-experience";
import { assetsQuery } from "@/lib/queries/assets";
import { productsQuery } from "@/lib/queries/commerce";
import { systemsQuery } from "@/lib/queries/systems";
import { searchEverything, type SearchHit } from "@/lib/ai/search";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";

export const Route = createFileRoute("/_authenticated/search")({
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s['q'] === "string" ? s['q'] : "",
  }),
  head: () => ({
    meta: [
      { title: "Search — AI Business Hub™" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SearchPage,
});

const KINDS = ["All", "Assets", "Products", "Business systems"] as const;
type Kind = (typeof KINDS)[number];

function hitLink(hit: SearchHit, query: string) {
  const label = <Highlight text={hit.title} query={query} />;
  if (hit.kind === "asset")
    return (
      <Link to="/vault/$assetId" params={{ assetId: hit.id }} className="hover:underline">
        {label}
      </Link>
    );
  if (hit.kind === "product")
    return (
      <Link to="/store/$slug" params={{ slug: hit.id }} className="hover:underline">
        {label}
      </Link>
    );
  return (
    <Link to="/business-systems" className="hover:underline">
      {label}
    </Link>
  );
}

function SearchPage() {
  const { q: initialQ } = Route.useSearch();
  const [q, setQ] = useState(initialQ);
  const [kind, setKind] = useState<Kind>("All");
  const [category, setCategory] = useState<string>("All");

  const assets = useQuery(assetsQuery);
  const products = useQuery(productsQuery);
  const systems = useQuery(systemsQuery);

  const pool = assets.data ?? [];
  const categories = useMemo(
    () => ["All", ...[...new Set(pool.map((a) => a.category))].sort()],
    [pool],
  );

  const hits = useMemo(() => {
    if (!q.trim()) return [];
    const scoped = category === "All" ? pool : pool.filter((a) => a.category === category);
    const all = searchEverything(q, {
      assets: scoped,
      systems: systems.data ?? [],
      products: products.data ?? [],
    });
    if (kind === "All") return all;
    const wanted = kind === "Assets" ? "asset" : kind === "Products" ? "product" : "system";
    return all.filter((h) => h.kind === wanted);
  }, [q, kind, category, pool, systems.data, products.data]);

  const suggestions = useMemo(
    () => [...new Set(pool.flatMap((a) => a.tags))].slice(0, 12),
    [pool],
  );

  const assetById = useMemo(() => new Map(pool.map((a) => [a.id, a])), [pool]);
  const grouped = useMemo(() => {
    const map = new Map<string, SearchHit[]>();
    for (const hit of hits) {
      const key = hit.kind === "asset" ? hit.badge : hit.kind === "product" ? "Products" : "Business systems";
      map.set(key, [...(map.get(key) ?? []), hit]);
    }
    return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [hits]);

  const loading = assets.isLoading || products.isLoading || systems.isLoading;

  return (
    <AppShell
      title="Search"
      description="One search across frameworks, worksheets, prompts, diagrams, products and business systems."
    >
      <div className="space-y-6">
        <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
          <Label htmlFor="global-search" className="text-sm">
            What are you looking for?
          </Label>
          <div className="relative mt-2">
            <SearchIcon
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="global-search"
              value={q}
              autoFocus
              onChange={(e) => setQ(e.target.value)}
              onBlur={() => q.trim() && track("search", { query: q.trim(), surface: "global" })}
              placeholder="pricing, onboarding, content calendar…"
              className="h-12 rounded-xl pl-10"
            />
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <p id="search-kind" className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Result type
              </p>
              <div role="group" aria-labelledby="search-kind" className="mt-2 flex flex-wrap gap-2">
                {KINDS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={kind === k}
                    onClick={() => setKind(k)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      kind === k
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:border-primary/40 hover:text-ink",
                    )}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="search-category" className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Category
              </Label>
              <select
                id="search-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-2 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {loading ? (
          <LoadingBlock label="Loading the index" />
        ) : !q.trim() ? (
          <EmptyState
            title="Search the whole platform"
            description="Type a keyword to search assets, products, business systems and categories at once."
          />
        ) : hits.length === 0 ? (
          <div className="space-y-4">
            <EmptyState
              title="No matches"
              description="Try a broader keyword, switch the result type back to All, or clear the category filter."
            />
            {suggestions.length > 0 && (
              <div className="rounded-2xl border border-border bg-background p-5 shadow-soft">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Popular searches
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {suggestions.map((tag) => (
                    <li key={tag}>
                      <button
                        type="button"
                        onClick={() => setQ(tag)}
                        className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-ink"
                      >
                        {tag}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6" aria-live="polite">
            <p className="text-sm text-muted-foreground">
              {hits.length} result{hits.length === 1 ? "" : "s"} for “{q}”
            </p>
            {grouped.map(([label, list]) => (
              <section key={label} aria-labelledby={`group-${label}`}>
                <h2 id={`group-${label}`} className="font-display text-base font-semibold text-ink">
                  {label} <span className="text-sm font-normal text-muted-foreground">({list.length})</span>
                </h2>
                <ul className="mt-3 grid gap-3 md:grid-cols-2">
                  {list.slice(0, 24).map((hit) => {
                    const asset = hit.kind === "asset" ? assetById.get(hit.id) : undefined;
                    return (
                      <li
                        key={`${hit.kind}-${hit.id}`}
                        className="rounded-2xl border border-border bg-background p-5 shadow-soft transition-colors hover:border-primary/40"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-[0.7rem] text-muted-foreground">
                          <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono">{hit.id}</span>
                          <span className="rounded-md bg-primary/10 px-1.5 py-0.5 font-medium text-primary">
                            {hit.badge}
                          </span>
                          {asset && <StatusBadge status={asset.status} />}
                          {asset && <span>{asset.category}</span>}
                        </div>
                        <p className="mt-2 text-sm font-semibold text-ink">{hitLink(hit, q)}</p>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          <Highlight text={hit.subtitle} query={q} />
                        </p>
                        {asset && (
                          <p className="mt-2 text-[0.7rem] text-muted-foreground">
                            {assetMetaLine(asset)} · {readingTime(asset)}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
