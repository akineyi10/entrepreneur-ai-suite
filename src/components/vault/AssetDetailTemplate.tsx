import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Copy, Download, Share2, Star, Target } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { difficultyOf, estimatedTime } from "@/data/asset-meta";
import type { Asset } from "@/data/assets";
import { AssetProgress } from "@/components/vault/AssetProgress";
import { AssetShelf } from "@/components/vault/AssetShelf";
import { DownloadCenter, downloadAssetFile } from "@/components/vault/DownloadCenter";
import { KnowledgeGraph } from "@/components/vault/KnowledgeGraph";
import { RelatedAssets } from "@/components/vault/RelatedAssets";
import { RelatedContent } from "@/components/vault/RelatedContent";
import { RichContent } from "@/components/vault/RichContent";
import { StatusBadge } from "@/components/vault/StatusBadge";
import { VersionHistory } from "@/components/vault/VersionHistory";
import { learningObjectives } from "@/lib/content/asset-index";
import {
  assetShareUrl,
  completedAssetIds,
  isNewAsset,
  readingTime,
  recommendFromActivity,
} from "@/lib/content/asset-experience";
import { track } from "@/lib/analytics";
import { collectionsQuery } from "@/lib/queries/content";
import { systemsQuery } from "@/lib/queries/systems";
import { useFavorites, useProgress, useRecentlyViewed } from "@/lib/queries/user-data";
import { cn } from "@/lib/utils";

function Block({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
      <h2 className="text-lg font-semibold text-ink">{heading}</h2>
      <div className="mt-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

/** Header action cluster — favorite + download, shared by every asset type. */
export function AssetDetailActions({ asset }: { asset: Asset }) {
  const { ids: favorites, toggle } = useFavorites();
  const favorite = favorites.includes(asset.id);
  const download = async () => {
    if (asset.downloadUrl) {
      track("asset_download", { asset_id: asset.id, surface: "detail-header" });
      window.open(asset.downloadUrl, "_blank", "noopener");
      return;
    }
    try {
      await downloadAssetFile(asset);
    } catch {
      toast.error("Download failed", { description: "Please try again in a moment." });
    }
  };

  const share = async () => {
    const url = assetShareUrl(asset);
    track("asset_share", { asset_id: asset.id });
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: asset.title, text: asset.summary, url });
        return;
      }
      await navigator.clipboard?.writeText(url);
      toast.success("Link copied", { description: "Share it with your team." });
    } catch {
      // Sharing cancelled — nothing to report.
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" className="rounded-xl" onClick={() => void share()}>
        <Share2 className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline">Share</span>
      </Button>
      <Button
        variant="outline"
        className="rounded-xl"
        aria-pressed={favorite}
        onClick={() =>
          toggle.mutate(asset.id, {
            onSuccess: (added) => {
              track("asset_favorite", { asset_id: asset.id, added });
              toast.success(added ? "Added to favorites" : "Removed from favorites");
            },
            onError: (err) =>
              toast.error("Could not update favorites", { description: (err as Error).message }),
          })
        }
      >
        <Star className={cn("size-4", favorite && "fill-primary text-primary")} aria-hidden="true" />
        <span className="hidden sm:inline">{favorite ? "Favorited" : "Favorite"}</span>
      </Button>
      <Button
        className="rounded-xl"
        onClick={() => void download()}
      >
        <Download className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline">Download</span>
      </Button>
    </div>
  );
}

/**
 * One reusable detail template for every asset type: metadata, description,
 * learning objectives, downloads, relationships, version history and CTA.
 */
export function AssetDetailTemplate({ asset, pool }: { asset: Asset; pool: Asset[] }) {
  const collections = useQuery(collectionsQuery);
  const systems = useQuery(systemsQuery);
  const objectives = learningObjectives(asset);
  const { ids: favorites } = useFavorites();
  const { items: recent, record } = useRecentlyViewed();
  const { records } = useProgress();
  const recordView = record.mutate;

  useEffect(() => {
    track("asset_view", { asset_id: asset.id, asset_type: asset.type });
    recordView(asset.id);
  }, [asset.id, asset.type, recordView]);

  const recommended = recommendFromActivity(
    { pool, favorites, recentIds: recent.map((r) => r.asset_id), progress: records },
    4,
  ).filter((a) => a.id !== asset.id);

  return (
    <>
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
        <span className="rounded-md border border-border px-2 py-1 text-muted-foreground">
          {difficultyOf(asset)} · {estimatedTime(asset)}
        </span>
        <span className="rounded-md border border-border px-2 py-1 text-muted-foreground">
          {readingTime(asset)}
        </span>
        {asset.featured && (
          <span className="rounded-md bg-sky/15 px-2 py-1 font-medium text-sky">Featured</span>
        )}
        {isNewAsset(asset) && (
          <span className="rounded-md bg-success/12 px-2 py-1 font-medium text-success">New</span>
        )}
        <span className="text-muted-foreground">Updated {asset.updatedAt}</span>
        {asset.publishedAt && (
          <span className="text-muted-foreground">· Published {asset.publishedAt}</span>
        )}
        {asset.author && <span className="text-muted-foreground">· {asset.author}</span>}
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

          <Block heading="Executive summary">
            <RichContent source={asset.description || asset.summary} />
          </Block>

          <Block heading="Purpose">
            <p>{asset.purpose}</p>
          </Block>

          {objectives.length > 0 && (
            <Block heading="Learning objectives">
              <ul className="space-y-2">
                {objectives.map((o) => (
                  <li key={o} className="flex gap-2.5">
                    <Target className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </Block>
          )}

          <Block heading="Why it matters">
            <p>{asset.whyItMatters}</p>
          </Block>

          {asset.steps.length > 0 && (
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
          )}

          {asset.aiPrompt && (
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
          )}

          {asset.example && (
            <Block heading="Example">
              <RichContent source={asset.example} />
            </Block>
          )}

          <AssetProgress asset={asset} />

          <KnowledgeGraph asset={asset} pool={pool} />

          <RelatedAssets asset={asset} pool={pool} />

          <RelatedContent
            asset={asset}
            collections={collections.data ?? []}
            systems={systems.data ?? []}
          />

          <VersionHistory assetId={asset.id} />

          <AssetShelf
            id="detail-recommended"
            title="Recommended next"
            description="Chosen from this asset's relationships and your recent activity."
            items={recommended}
            completedIds={completedAssetIds(records)}
            surface="asset-detail-recommended"
            emptyTitle="No suggestions yet"
            emptyDescription="Favorite a few assets and we will line up the natural next steps."
          />
        </div>

        <div className="space-y-6">
          <Block heading="When to use">
            <p>{asset.whenToUse}</p>
          </Block>

          <DownloadCenter asset={asset} />

          {asset.mistakes.length > 0 && (
            <Block heading="Common mistakes">
              <ul className="list-disc space-y-2 pl-5">
                {asset.mistakes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </Block>
          )}

          {asset.tags.length > 0 && (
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
          )}

          <section className="rounded-2xl border border-primary/30 bg-primary/5 p-6">
            <h2 className="text-lg font-semibold text-ink">Put this to work</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Pair this asset with the system it belongs to and track it in your workspace.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild className="rounded-xl">
                <Link to="/dashboard">Open workspace</Link>
              </Button>
              <Button asChild variant="outline" className="rounded-xl">
                <Link to="/copilot">Ask AI Copilot</Link>
              </Button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
