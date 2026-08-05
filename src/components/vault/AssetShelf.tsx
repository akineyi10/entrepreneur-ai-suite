import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Clock, Sparkles } from "lucide-react";
import type { Asset } from "@/data/assets";
import { assetMetaLine, isNewAsset, readingTime } from "@/lib/content/asset-experience";
import { EmptyState } from "@/components/state/DataStates";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export function AssetMiniCard({
  asset,
  completed,
  surface,
}: {
  asset: Asset;
  completed?: boolean;
  surface?: string;
}) {
  return (
    <Link
      to="/vault/$assetId"
      params={{ assetId: asset.id }}
      onClick={() => surface && track("asset_view", { asset_id: asset.id, surface })}
      className="flex h-full flex-col rounded-xl border border-border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-muted/50"
    >
      <span className="flex flex-wrap items-center gap-2 text-[0.7rem] text-muted-foreground">
        <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono">{asset.id}</span>
        <span className="rounded-md bg-primary/10 px-1.5 py-0.5 font-medium text-primary">
          {asset.type}
        </span>
        {isNewAsset(asset) && (
          <span className="inline-flex items-center gap-1 rounded-md bg-success/12 px-1.5 py-0.5 font-medium text-success">
            <Sparkles className="size-3" aria-hidden="true" />
            New
          </span>
        )}
        {completed && (
          <span className="inline-flex items-center gap-1 rounded-md bg-success/12 px-1.5 py-0.5 font-medium text-success">
            <CheckCircle2 className="size-3" aria-hidden="true" />
            Completed
          </span>
        )}
      </span>
      <span className="mt-2 text-sm font-semibold text-ink">{asset.title}</span>
      <span className="mt-1 line-clamp-2 text-xs text-muted-foreground">{asset.summary}</span>
      <span className="mt-3 flex flex-wrap items-center gap-3 text-[0.7rem] text-muted-foreground">
        <span>{assetMetaLine(asset)}</span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3" aria-hidden="true" />
          {readingTime(asset)}
        </span>
      </span>
    </Link>
  );
}

/**
 * Reusable asset shelf: heading, optional action, and a responsive grid of
 * mini cards with a helpful empty state. Every widget on the dashboard,
 * collection pages and detail pages renders through this component.
 */
export function AssetShelf({
  id,
  title,
  description,
  items,
  completedIds,
  action,
  emptyTitle,
  emptyDescription,
  emptyAction,
  columns = 2,
  surface,
  className,
}: {
  id: string;
  title: string;
  description?: string;
  items: Asset[];
  completedIds?: Set<string>;
  action?: ReactNode;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
  columns?: 2 | 3;
  surface?: string;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={`${id}-heading`}
      className={cn("rounded-2xl border border-border bg-background p-6 shadow-soft", className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id={`${id}-heading`} className="text-lg font-semibold text-ink">
            {title}
          </h2>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>

      {items.length === 0 ? (
        <div className="mt-5">
          <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
        </div>
      ) : (
        <ul className={cn("mt-5 grid gap-3", columns === 3 ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2")}>
          {items.map((asset) => (
            <li key={asset.id}>
              <AssetMiniCard
                asset={asset}
                completed={completedIds?.has(asset.id) ?? false}
                surface={surface ?? ""}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
