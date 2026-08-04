import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Copy, Download, Star } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { difficultyOf, estimatedTime } from "@/data/asset-meta";
import { KnowledgeGraph } from "@/components/vault/KnowledgeGraph";
import { RelatedContent } from "@/components/vault/RelatedContent";
import { StatusBadge } from "@/components/vault/StatusBadge";
import { VersionHistory } from "@/components/vault/VersionHistory";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { assetQuery, assetsQuery } from "@/lib/queries/assets";
import { collectionsQuery } from "@/lib/queries/content";
import { systemsQuery } from "@/lib/queries/systems";
import { useFavorites } from "@/lib/queries/user-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/vault/$assetId")({
  head: () => ({
    meta: [
      { title: "Asset — Master Asset Vault" },
      { name: "robots", content: "noindex" },
    ],
  }),
  notFoundComponent: AssetNotFound,
  component: AssetDetailPage,
});

function AssetNotFound() {
  return (
    <AppShell title="Asset not found" description="That asset ID is not in the vault.">
      <Button asChild className="rounded-xl">
        <Link to="/vault">Back to the vault</Link>
      </Button>
    </AppShell>
  );
}

function Block({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
      <h2 className="text-lg font-semibold text-ink">{heading}</h2>
      <div className="mt-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function AssetDetailPage() {
  const { assetId } = Route.useParams();
  const assetResult = useQuery(assetQuery(assetId));
  const allAssets = useQuery(assetsQuery);
  const collections = useQuery(collectionsQuery);
  const systems = useQuery(systemsQuery);
  const { ids: favorites, toggle } = useFavorites();

  if (assetResult.isLoading) return <LoadingBlock label="Loading asset" />;
  if (assetResult.error)
    return (
      <AppShell title="Asset" description="Something went wrong.">
        <ErrorState onRetry={() => void assetResult.refetch()} />
      </AppShell>
    );

  const asset = assetResult.data;
  if (!asset) return <AssetNotFound />;

  const pool = allAssets.data ?? [];
  const favorite = favorites.includes(asset.id);
  const related = asset.related
    .map((id) => pool.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return (
    <AppShell
      title={asset.title}
      description={asset.subtitle}
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="rounded-xl"
            aria-pressed={favorite}
            onClick={() => {
              toggle.mutate(asset.id, {
                onSuccess: (added) =>
                  toast.success(added ? "Added to favorites" : "Removed from favorites"),
                onError: (err) =>
                  toast.error("Could not update favorites", { description: (err as Error).message }),
              });
            }}
          >
            <Star className={cn("size-4", favorite && "fill-primary text-primary")} aria-hidden="true" />
            <span className="hidden sm:inline">{favorite ? "Favorited" : "Favorite"}</span>
          </Button>
          <Button
            className="rounded-xl"
            onClick={() =>
              toast.success("Download queued", {
                description: "Demo behaviour — file delivery is not connected yet.",
              })
            }
          >
            <Download className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Download</span>
          </Button>
        </div>
      }
    >
      <Link
        to="/vault"
        className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to the vault
      </Link>

      <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-md bg-muted px-2 py-1 font-mono text-muted-foreground">{asset.id}</span>
        <span className="rounded-md bg-primary/10 px-2 py-1 font-medium text-primary">{asset.type}</span>
        <span className="rounded-md border border-border px-2 py-1 text-muted-foreground">
          {asset.category}
        </span>
        <span className="rounded-md border border-border px-2 py-1 text-muted-foreground">
          v{asset.version}
        </span>
        <StatusBadge status={asset.status} className="px-2 py-1 text-xs" />
        <span className="text-muted-foreground">Updated {asset.updatedAt}</span>
        <span className="rounded-md border border-border px-2 py-1 text-muted-foreground">
          {difficultyOf(asset)} · {estimatedTime(asset)}
        </span>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {asset.locked && (
            <section className="rounded-2xl border border-primary/30 bg-primary/5 p-6">
              <h2 className="text-lg font-semibold text-ink">Premium content locked</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                The step-by-step instructions, AI companion prompt, example, and common mistakes
                for this asset are included with the product that contains it.
              </p>
              <Button asChild className="mt-4 rounded-xl">
                <Link to="/store">Browse products</Link>
              </Button>
            </section>
          )}
          <Block heading="Purpose">
            <p>{asset.purpose}</p>
          </Block>

          <Block heading="Why it matters">
            <p>{asset.whyItMatters}</p>
          </Block>

          <Block heading="How to use it">
            <ol className="space-y-3">
              {asset.steps.map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary">
                    {i + 1}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </Block>

          <section className="rounded-2xl border border-border bg-ink p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-background">AI companion prompt</h2>
              <Button
                variant="secondary"
                size="sm"
                className="rounded-lg"
                onClick={() => {
                  void navigator.clipboard?.writeText(asset.aiPrompt);
                  toast.success("Prompt copied", { description: "Paste it into your AI assistant." });
                }}
              >
                <Copy className="size-4" aria-hidden="true" />
                Copy
              </Button>
            </div>
            <p className="mt-4 whitespace-pre-wrap rounded-xl bg-background/10 p-4 font-mono text-sm leading-relaxed text-background/90">
              {asset.aiPrompt}
            </p>
          </section>

          <Block heading="Example">
            <p>{asset.example}</p>
          </Block>

          <KnowledgeGraph asset={asset} pool={pool} />

          <RelatedContent
            asset={asset}
            collections={collections.data ?? []}
            systems={systems.data ?? []}
          />

          <VersionHistory assetId={asset.id} />
        </div>

        <div className="space-y-6">
          <Block heading="When to use">
            <p>{asset.whenToUse}</p>
          </Block>

          <Block heading="Common mistakes">
            <ul className="list-disc space-y-2 pl-5">
              {asset.mistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </Block>

          <Block heading="Tags">
            <ul className="flex flex-wrap gap-2">
              {asset.tags.map((t) => (
                <li key={t}>
                  <Link
                    to="/vault"
                    search={{ q: t }}
                    className="inline-block rounded-full border border-border px-2.5 py-1 text-xs hover:text-primary"
                  >
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
          </Block>

          {related.length > 0 && (
            <Block heading="Related assets">
              <ul className="space-y-2">
                {related.map((r) => (
                  <li key={r.id}>
                    <Link
                      to="/vault/$assetId"
                      params={{ assetId: r.id }}
                      className="rounded-md font-medium text-primary hover:underline"
                    >
                      {r.id} · {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </Block>
          )}
        </div>
      </div>
    </AppShell>
  );
}