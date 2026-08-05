import { Link } from "@tanstack/react-router";
import { CheckCircle2, Clock, Link2, Signal, Sparkles, Star } from "lucide-react";
import type { Asset } from "@/data/assets";
import { difficultyOf, estimatedTime, relatedCount } from "@/data/asset-meta";
import { StatusBadge } from "@/components/vault/StatusBadge";
import { isNewAsset, readingTime } from "@/lib/content/asset-experience";
import { cn } from "@/lib/utils";

const difficultyTone: Record<string, string> = {
  Beginner: "bg-success/12 text-success",
  Intermediate: "bg-sky/15 text-sky",
  Advanced: "bg-primary/10 text-primary",
};

export function AssetCard({
  asset,
  pool,
  favorite,
  completed = false,
  onToggleFavorite,
}: {
  asset: Asset;
  pool?: Asset[];
  favorite: boolean;
  completed?: boolean;
  onToggleFavorite: (id: string) => void;
}) {
  const difficulty = difficultyOf(asset);
  const time = estimatedTime(asset);
  const related = relatedCount(asset, pool);

  return (
    <article className="relative flex flex-col rounded-2xl border border-border bg-background p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.7rem] text-muted-foreground">
            {asset.id}
          </span>
          <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[0.7rem] font-medium text-primary">
            {asset.type}
          </span>
          <StatusBadge status={asset.status} />
          {asset.featured && (
            <span className="rounded-md bg-sky/15 px-1.5 py-0.5 text-[0.7rem] font-medium text-sky">
              Featured
            </span>
          )}
          {isNewAsset(asset) && (
            <span className="inline-flex items-center gap-1 rounded-md bg-success/12 px-1.5 py-0.5 text-[0.7rem] font-medium text-success">
              <Sparkles className="size-3" aria-hidden="true" />
              New
            </span>
          )}
          {completed && (
            <span className="inline-flex items-center gap-1 rounded-md bg-success/12 px-1.5 py-0.5 text-[0.7rem] font-medium text-success">
              <CheckCircle2 className="size-3" aria-hidden="true" />
              Completed
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => onToggleFavorite(asset.id)}
          aria-pressed={favorite}
          aria-label={favorite ? `Remove ${asset.title} from favorites` : `Add ${asset.title} to favorites`}
          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
        >
          <Star className={cn("size-4", favorite && "fill-primary text-primary")} aria-hidden="true" />
        </button>
      </div>

      <h3 className="mt-3 text-base font-semibold text-ink">
        <Link
          to="/vault/$assetId"
          params={{ assetId: asset.id }}
          className="rounded-md after:absolute after:inset-0 hover:text-primary"
        >
          {asset.title}
        </Link>
      </h3>
      <p className="mt-1 text-xs text-muted-foreground">{asset.subtitle}</p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{asset.summary}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-[0.7rem] text-muted-foreground">
        <span
          className={cn("rounded-md px-1.5 py-0.5 font-medium", difficultyTone[difficulty])}
        >
          <Signal className="mr-1 inline size-3" aria-hidden="true" />
          {difficulty}
        </span>
        <span className="rounded-md border border-border px-1.5 py-0.5">
          <Clock className="mr-1 inline size-3" aria-hidden="true" />
          {time}
        </span>
        <span className="rounded-md border border-border px-1.5 py-0.5">
          <Link2 className="mr-1 inline size-3" aria-hidden="true" />
          {related} related
        </span>
        <span className="rounded-md border border-border px-1.5 py-0.5">{readingTime(asset)}</span>
        <span className="rounded-md border border-border px-1.5 py-0.5">{asset.category}</span>
        <span className="rounded-md border border-border px-1.5 py-0.5">v{asset.version}</span>
        <span>Updated {asset.updatedAt}</span>
      </div>
    </article>
  );
}