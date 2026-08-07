import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Search } from "lucide-react";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState, ErrorState, LoadingCards } from "@/components/state/DataStates";
import { ASSET_TYPES, ASSET_TYPE_LABELS, type AssetType } from "@/data/assets";
import { assetsQuery } from "@/lib/queries/assets";
import { useCatalogStats } from "@/lib/queries/catalog";
import { useAuth } from "@/hooks/use-auth";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const title = "Library — AI Business Hub™";
const description =
  "Browse the AI Business Hub library: frameworks, worksheets, prompts, diagrams, dashboards, templates, and case studies for planning, launching, growing, and automating a business.";

export const Route = createFileRoute("/library/")({
  validateSearch: (search: Record<string, unknown>): { category?: string | undefined } => ({
    category: typeof search['category'] === "string" ? (search['category'] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://www.aibusinesshubcom.com/og-image.jpg" },
      { name: "twitter:image", content: "https://www.aibusinesshubcom.com/og-image.jpg" },
    ],
    links: [{ rel: "canonical", href: "https://www.aibusinesshubcom.com/library" }],
  }),
  component: LibraryPage,
});

function Chip({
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

function LibraryPage() {
  const assetsResult = useQuery(assetsQuery);
  const stats = useCatalogStats();
  const { category: categoryParam } = Route.useSearch();
  const navigate = useNavigate({ from: "/library/" });
  const { session } = useAuth();
  const assets = useMemo(() => assetsResult.data ?? [], [assetsResult.data]);

  const [q, setQ] = useState("");
  const [type, setType] = useState<AssetType | null>(null);
  const category = categoryParam ?? null;
  const setCategory = (next: string | null) =>
    void navigate({ search: { category: next ?? undefined }, replace: true });

  const categories = useMemo(
    () => Array.from(new Set(assets.map((a) => a.category))).sort(),
    [assets],
  );

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return assets.filter((a) => {
      if (type && a.type !== type) return false;
      if (category && a.category !== category) return false;
      if (!needle) return true;
      return [a.id, a.title, a.subtitle, a.summary, a.category, a.type, ...a.tags]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [assets, q, type, category]);

  const typesWithContent = ASSET_TYPES.filter((t) => (stats.byType[t] ?? 0) > 0);
  const comingSoon = ASSET_TYPES.filter((t) => !(stats.byType[t] ?? 0));

  return (
    <PageShell>
      <PageHeader
        eyebrow="Library"
        title="Every system, in one place"
        description={
          stats.isLoading
            ? "The library is organised by asset type so you can go straight to the resource that matches the work in front of you."
            : `${stats.assets} published assets across ${stats.categories} business categories — ${stats.typeSummary}.`
        }
      >
        <Button asChild size="lg" className="rounded-xl px-7">
          <Link to={session ? "/vault" : "/register"}>
            {session ? "Open the Master Asset Vault" : "Create a free account"}
          </Link>
        </Button>
      </PageHeader>

      <section className="container-page py-14 sm:py-16">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Label htmlFor="library-search" className="sr-only">
              Search the library
            </Label>
            <Input
              id="library-search"
              type="search"
              value={q}
              placeholder="Search frameworks, worksheets, prompts, templates…"
              onChange={(e) => setQ(e.target.value)}
              onBlur={() => q.trim() && track("search", { query: q.trim(), surface: "library" })}
              className="h-11 rounded-xl pl-10"
            />
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <p
                id="library-type-label"
                className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
              >
                Format
              </p>
              <div role="group" aria-labelledby="library-type-label" className="flex flex-wrap gap-2">
                <Chip active={!type} onClick={() => setType(null)}>
                  All formats
                </Chip>
                {typesWithContent.map((t) => (
                  <Chip key={t} active={type === t} onClick={() => setType(type === t ? null : t)}>
                    {ASSET_TYPE_LABELS[t]} ({stats.byType[t]})
                  </Chip>
                ))}
              </div>
            </div>

            {categories.length > 0 && (
              <div>
                <p
                  id="library-category-label"
                  className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                >
                  Category
                </p>
                <div
                  role="group"
                  aria-labelledby="library-category-label"
                  className="flex flex-wrap gap-2"
                >
                  <Chip active={!category} onClick={() => setCategory(null)}>
                    All categories
                  </Chip>
                  {categories.map((c) => (
                    <Chip
                      key={c}
                      active={category === c}
                      onClick={() => setCategory(category === c ? null : c)}
                    >
                      {c}
                    </Chip>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <p aria-live="polite" className="mt-6 text-sm text-muted-foreground">
          {assetsResult.isLoading
            ? "Loading the library…"
            : `Showing ${results.length} of ${assets.length} assets`}
        </p>

        {assetsResult.isLoading ? (
          <div className="mt-4">
            <LoadingCards count={6} label="Loading the library" />
          </div>
        ) : assetsResult.error ? (
          <div className="mt-4">
            <ErrorState onRetry={() => void assetsResult.refetch()} />
          </div>
        ) : results.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="Nothing matches that search yet"
              description="Try a different keyword, or clear the format and category filters to see the full library."
              action={
                <Button
                  variant="outline"
                  className="rounded-xl"
                  onClick={() => {
                    setQ("");
                    setType(null);
                    setCategory(null);
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.slice(0, 60).map((asset) => (
              <article
                key={asset.id}
                className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  {ASSET_TYPE_LABELS[asset.type] ?? asset.type} · {asset.category}
                </p>
                <h2 className="mt-2 font-display text-lg font-semibold text-ink">{asset.title}</h2>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {asset.summary}
                </p>
                <Link
                  to="/library/$assetId"
                  params={{ assetId: asset.id }}
                  onClick={() => track("asset_view", { asset_id: asset.id, surface: "library" })}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-primary hover:underline"
                >
                  Open {asset.id}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        )}

        {results.length > 60 && (
          <p className="mt-6 text-sm text-muted-foreground">
            Showing the first 60 matches —{" "}
            narrow it down with the search box and filters above, or{" "}
            <Link to="/register" className="font-medium text-primary hover:underline">
              create a free account
            </Link>{" "}
            to browse everything in the Master Asset Vault.
          </p>
        )}

        {!assetsResult.isLoading && comingSoon.length > 0 && (
          <p className="mt-10 text-sm text-muted-foreground">
            Coming soon: {comingSoon.map((t) => ASSET_TYPE_LABELS[t]).join(", ")}.
          </p>
        )}
      </section>
    </PageShell>
  );
}
