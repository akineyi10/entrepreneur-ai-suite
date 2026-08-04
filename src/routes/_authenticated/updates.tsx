import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bug, Package, PackagePlus, Sparkles, Wrench } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { assets } from "@/data/assets";
import { allAssetUpdatesQuery, allProductReleasesQuery } from "@/lib/queries/content";
import { productsQuery, useEntitlements } from "@/lib/queries/commerce";

const title = "Product Updates — AI Business Hub™";
const description =
  "New releases, updated frameworks, new prompt packs, fixes and full release notes across the Hub.";

export const Route = createFileRoute("/_authenticated/updates")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: UpdatesPage,
});

const FILTERS = [
  { id: "all", label: "Everything" },
  { id: "releases", label: "New releases" },
  { id: "frameworks", label: "Updated frameworks" },
  { id: "prompts", label: "New prompt packs" },
  { id: "fixes", label: "Fixes" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

function UpdatesPage() {
  const [filter, setFilter] = useState<FilterId>("all");
  const [ownedOnly, setOwnedOnly] = useState(false);
  const releases = useQuery(allProductReleasesQuery);
  const assetUpdates = useQuery(allAssetUpdatesQuery);
  const products = useQuery(productsQuery);
  const { slugs } = useEntitlements();

  const productTitle = (slug: string) =>
    products.data?.find((p) => p.slug === slug)?.title ?? slug;
  const assetOf = (id: string) => assets.find((a) => a.id === id);

  const isLoading = releases.isLoading || assetUpdates.isLoading;

  type Entry = {
    key: string;
    kind: "release" | "framework" | "prompt" | "fix" | "asset";
    heading: string;
    body: string;
    version: string;
    date: string;
    owned: boolean;
    to?: { assetId: string };
  };

  const releaseEntries: Entry[] = (releases.data ?? []).map((r) => ({
    key: `release-${r.productSlug}-${r.version}`,
    kind: "release",
    heading: `${productTitle(r.productSlug)} ${r.version}`,
    body: r.notes,
    version: r.version,
    date: r.releasedOn,
    owned: slugs.includes(r.productSlug),
  }));

  const assetEntries: Entry[] = (assetUpdates.data ?? []).map((u) => {
    const asset = assetOf(u.assetId);
    const isFix = /fix|correct|typo|clarif/i.test(u.changeSummary);
    const kind: Entry["kind"] = isFix
      ? "fix"
      : asset?.type === "Framework"
        ? "framework"
        : asset?.type === "Prompt"
          ? "prompt"
          : "asset";
    return {
      key: `asset-${u.assetId}-${u.version}`,
      kind,
      heading: `${asset?.title ?? u.assetId} ${u.version}`,
      body: u.changeSummary,
      version: u.version,
      date: u.releasedOn,
      owned: true,
      to: { assetId: u.assetId },
    };
  });

  const all = [...releaseEntries, ...assetEntries].sort((a, b) => b.date.localeCompare(a.date));

  const filtered = all
    .filter((e) => {
      if (filter === "all") return true;
      if (filter === "releases") return e.kind === "release";
      if (filter === "frameworks") return e.kind === "framework";
      if (filter === "prompts") return e.kind === "prompt";
      return e.kind === "fix";
    })
    .filter((e) => (ownedOnly ? e.owned : true));

  const iconFor = (kind: Entry["kind"]) =>
    kind === "release"
      ? Package
      : kind === "framework"
        ? Wrench
        : kind === "prompt"
          ? Sparkles
          : kind === "fix"
            ? Bug
            : PackagePlus;

  return (
    <AppShell
      title="Product updates"
      description="Everything shipped across the Hub, newest first."
      actions={
        <Button
          variant={ownedOnly ? "default" : "outline"}
          className="rounded-xl"
          aria-pressed={ownedOnly}
          onClick={() => setOwnedOnly((v) => !v)}
        >
          {ownedOnly ? "Showing my products" : "Only my products"}
        </Button>
      }
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter updates">
        {FILTERS.map((f) => (
          <Button
            key={f.id}
            size="sm"
            variant={filter === f.id ? "default" : "outline"}
            className="rounded-xl"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      <div className="mt-6">
        {isLoading ? (
          <LoadingBlock label="Loading release notes" />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No updates in this view"
            description="Try a different filter, or turn off the owned-products toggle to see everything shipped."
          />
        ) : (
          <ol className="space-y-4">
            {filtered.map((entry) => {
              const Icon = iconFor(entry.kind);
              return (
                <li
                  key={entry.key}
                  className="rounded-2xl border border-border bg-background p-6 shadow-soft"
                >
                  <div className="flex flex-wrap items-start gap-4">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-base font-semibold text-ink">
                          {entry.heading}
                        </h2>
                        {entry.owned && entry.kind === "release" ? (
                          <span className="rounded-md bg-success/10 px-1.5 py-0.5 text-xs font-medium text-success">
                            In your library
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {entry.body}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {new Date(entry.date).toLocaleDateString()} · version {entry.version}
                      </p>
                      {entry.to ? (
                        <Link
                          to="/vault/$assetId"
                          params={{ assetId: entry.to.assetId }}
                          className="mt-3 inline-flex rounded-md text-sm font-medium text-primary hover:underline"
                        >
                          Open the asset
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </AppShell>
  );
}