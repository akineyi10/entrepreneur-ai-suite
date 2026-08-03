import { Link } from "@tanstack/react-router";
import { Clock, Link2, Signal, Star } from "lucide-react";
import type { Asset } from "@/data/assets";
import { difficultyOf, estimatedTime, relatedCount } from "@/data/asset-meta";
import { cn } from "@/lib/utils";

const statusTone: Record<string, string> = {
  Published: "bg-success/12 text-success",
  Draft: "bg-muted text-muted-foreground",
  "Coming Soon": "bg-sky/15 text-sky",
};

const difficultyTone: Record<string, string> = {
  Beginner: "bg-success/12 text-success",
  Intermediate: "bg-sky/15 text-sky",
  Advanced: "bg-primary/10 text-primary",
};

export function AssetCard({
  asset,
  favorite,
  onToggleFavorite,
}: {
  asset: Asset;
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
}) {
  const difficulty = difficultyOf(asset);
  const time = estimatedTime(asset);
  const related = relatedCount(asset);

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
          <span
            className={cn(
              "rounded-md px-1.5 py-0.5 text-[0.7rem] font-medium",
              statusTone[asset.status],
            )}
          >
            {asset.status}
          </span>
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
        <span className="rounded-md border border-border px-1.5 py-0.5">{asset.category}</span>
        <span className="rounded-md border border-border px-1.5 py-0.5">v{asset.version}</span>
        <span>Updated {asset.updatedAt}</span>
      </div>
    </article>
  );
}