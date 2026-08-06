import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Download, RefreshCw, Search } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { assetsQuery } from "@/lib/queries/assets";
import { productsQuery, useDownloads, useEntitlements } from "@/lib/queries/commerce";
import { useRecentlyViewed } from "@/lib/queries/user-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/my-library")({
  head: () => ({
    meta: [
      { title: "My Library — AI Business Hub™" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MyLibraryPage,
});

const ACCESS = ["All", "Free", "Premium"] as const;

function MyLibraryPage() {
  const products = useQuery(productsQuery);
  const assets = useQuery(assetsQuery);
  const { entitlements, isLoading, error } = useEntitlements();
  const { downloads } = useDownloads();
  const { items: recentlyViewed } = useRecentlyViewed();
  const [q, setQ] = useState("");
  const [access, setAccess] = useState<(typeof ACCESS)[number]>("All");

  const catalogue = products.data ?? [];
  const owned = useMemo(
    () =>
      entitlements
        .map((e) => {
          const product = catalogue.find((p) => p.slug === e.product_slug);
          return product ? { product, entitlement: e } : null;
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [entitlements, catalogue],
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return owned.filter(({ product }) => {
      if (access !== "All" && product.accessType !== access) return false;
      if (!needle) return true;
      return `${product.title} ${product.summary} ${product.category}`
        .toLowerCase()
        .includes(needle);
    });
  }, [owned, q, access]);

  const updates = owned.filter(({ product, entitlement }) => entitlement.acquired_version !== product.version);

  // Every individual asset unlocked by the products the customer owns
  // (bundles included, since owning a bundle grants its child products too).
  const ownedAssets = useMemo(() => {
    const bySlug = new Map(catalogue.map((p) => [p.slug, p]));
    const ids = new Set<string>();
    for (const { product } of owned) {
      for (const id of product.assetIds) ids.add(id);
      for (const childSlug of product.bundleProductSlugs) {
        for (const id of bySlug.get(childSlug)?.assetIds ?? []) ids.add(id);
      }
    }
    const pool = assets.data ?? [];
    return pool.filter((a) => ids.has(a.id));
  }, [owned, catalogue, assets.data]);

  const filteredAssets = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return ownedAssets;
    return ownedAssets.filter((a) =>
      `${a.id} ${a.title} ${a.summary} ${a.category} ${a.type}`.toLowerCase().includes(needle),
    );
  }, [ownedAssets, q]);

  const recentDownloads = downloads.slice(0, 5);
  const continueReading = recentlyViewed
    .map((r) => (assets.data ?? []).find((a) => a.id === r.asset_id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a))
    .slice(0, 4);

  return (
    <AppShell
      title="My Library"
      description="Everything you own, plus what to pick up next."
      actions={
        <Button asChild variant="outline" className="rounded-xl">
          <Link to="/store">Browse the store</Link>
        </Button>
      }
    >
      {isLoading || products.isLoading ? (
        <LoadingBlock label="Loading your library" />
      ) : error ? (
        <ErrorState />
      ) : (
        <div className="space-y-8">
          {continueReading.length > 0 && (
            <section aria-labelledby="continue-heading">
              <h2 id="continue-heading" className="font-display text-lg font-semibold text-ink">
                Continue reading
              </h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {continueReading.map((a) => (
                  <Link
                    key={a.id}
                    to="/vault/$assetId"
                    params={{ assetId: a.id }}
                    className="rounded-2xl border border-border bg-background p-5 shadow-soft transition-colors hover:border-primary/40"
                  >
                    <span className="font-mono text-[0.7rem] text-muted-foreground">{a.id}</span>
                    <p className="mt-1 text-sm font-semibold text-ink">{a.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{a.summary}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="owned-heading">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="owned-heading" className="font-display text-lg font-semibold text-ink">
                Your products
              </h2>
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <Label htmlFor="library-search" className="text-xs text-muted-foreground">
                    Search
                  </Label>
                  <div className="relative mt-1">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      id="library-search"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Search your products"
                      className="h-10 w-56 rounded-xl pl-9"
                    />
                  </div>
                </div>
                <div role="group" aria-label="Filter by access" className="flex gap-2 pb-1">
                  {ACCESS.map((a) => (
                    <button
                      key={a}
                      type="button"
                      aria-pressed={access === a}
                      onClick={() => setAccess(a)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                        access === a
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground hover:text-ink",
                      )}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title={owned.length === 0 ? "Your library is empty" : "No products match"}
                  description={
                    owned.length === 0
                      ? "Claim the free QuickStart Kit or browse the store to add your first product."
                      : "Try a different search term or clear the access filter."
                  }
                  action={
                    owned.length === 0 ? (
                      <Button asChild className="rounded-xl">
                        <Link to="/free-kit">Get the free QuickStart Kit</Link>
                      </Button>
                    ) : undefined
                  }
                />
              </div>
            ) : (
              <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filtered.map(({ product, entitlement }) => {
                  const outdated = entitlement.acquired_version !== product.version;
                  const assetCount = product.assetIds.length;
                  return (
                    <article
                      key={product.slug}
                      className="flex flex-col rounded-2xl border border-border bg-background p-6 shadow-soft"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-[0.7rem] text-muted-foreground">
                        <span className="rounded-md bg-muted px-1.5 py-0.5">{product.category}</span>
                        <span className="rounded-md border border-border px-1.5 py-0.5">
                          v{entitlement.acquired_version}
                        </span>
                        <span className="rounded-md border border-border px-1.5 py-0.5">
                          {assetCount} assets
                        </span>
                        {outdated && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-sky/15 px-1.5 py-0.5 font-medium text-sky">
                            <RefreshCw className="size-3" aria-hidden="true" />
                            v{product.version} available
                          </span>
                        )}
                      </div>
                      <h3 className="mt-3 font-display text-base font-semibold text-ink">
                        {product.title}
                      </h3>
                      <p className="mt-2 flex-1 text-sm text-muted-foreground">{product.summary}</p>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <Button asChild size="sm" className="rounded-xl">
                          <Link to="/downloads" search={{ product: product.slug }}>
                            <Download className="size-4" aria-hidden="true" />
                            Downloads
                          </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline" className="rounded-xl">
                          <Link to="/store/$slug" params={{ slug: product.slug }}>
                            Product page
                            <ArrowRight className="size-4" aria-hidden="true" />
                          </Link>
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section aria-labelledby="owned-assets-heading">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="owned-assets-heading" className="font-display text-lg font-semibold text-ink">
                Your assets
              </h2>
              <p className="text-xs text-muted-foreground">
                {ownedAssets.length} unlocked by your purchases
              </p>
            </div>
            {filteredAssets.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title={ownedAssets.length === 0 ? "No assets unlocked yet" : "No assets match"}
                  description={
                    ownedAssets.length === 0
                      ? "Assets appear here automatically the moment a purchase completes."
                      : "Try a different search term."
                  }
                />
              </div>
            ) : (
              <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredAssets.map((a) => (
                  <li key={a.id}>
                    <Link
                      to="/vault/$assetId"
                      params={{ assetId: a.id }}
                      className="flex h-full flex-col rounded-2xl border border-border bg-background p-5 shadow-soft transition-colors hover:border-primary/40"
                    >
                      <span className="font-mono text-[0.7rem] text-muted-foreground">{a.id}</span>
                      <span className="mt-1 text-sm font-semibold text-ink">{a.title}</span>
                      <span className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {a.summary}
                      </span>
                      <span className="mt-3 flex flex-wrap gap-2 text-[0.7rem] text-muted-foreground">
                        <span className="rounded-md bg-muted px-1.5 py-0.5">{a.type}</span>
                        <span className="rounded-md border border-border px-1.5 py-0.5">
                          {a.category}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section
              aria-labelledby="updates-heading"
              className="rounded-2xl border border-border bg-background p-6 shadow-soft"
            >
              <h2 id="updates-heading" className="font-display text-base font-semibold text-ink">
                Updates available
              </h2>
              {updates.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Everything in your library is on the latest version.
                </p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {updates.map(({ product, entitlement }) => (
                    <li key={product.slug} className="flex items-center justify-between gap-3">
                      <span className="text-sm text-ink">{product.title}</span>
                      <span className="text-xs text-muted-foreground">
                        v{entitlement.acquired_version} → v{product.version}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section
              aria-labelledby="recent-downloads-heading"
              className="rounded-2xl border border-border bg-background p-6 shadow-soft"
            >
              <h2
                id="recent-downloads-heading"
                className="font-display text-base font-semibold text-ink"
              >
                Recently downloaded
              </h2>
              {recentDownloads.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Nothing downloaded yet. The Download Center lists every asset you own.
                </p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {recentDownloads.map((d) => (
                    <li key={d.asset_id} className="flex items-center justify-between gap-3">
                      <Link
                        to="/vault/$assetId"
                        params={{ assetId: d.asset_id }}
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        {d.asset_id}
                      </Link>
                      <span className="text-xs text-muted-foreground">
                        v{d.version} · {d.downloaded_at.slice(0, 10)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </AppShell>
  );
}