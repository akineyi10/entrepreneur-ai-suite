import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Gauge } from "lucide-react";
import type { Recommendation } from "@/lib/ai/recommendations";

export function RecommendationGrid({ items }: { items: Recommendation[] }) {
  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
        Set a goal or open a few assets and recommendations will appear here.
      </p>
    );
  }
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {items.map((r) => (
        <li key={r.assetId}>
          <Link
            to="/vault/$assetId"
            params={{ assetId: r.assetId }}
            className="flex h-full flex-col rounded-2xl border border-border bg-background p-5 shadow-soft transition-colors hover:border-primary/40"
          >
            <span className="inline-flex w-fit rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              {r.type}
            </span>
            <span className="mt-3 font-display text-base font-semibold text-ink">{r.title}</span>
            <span className="mt-1 text-sm leading-relaxed text-muted-foreground">{r.reason}</span>
            <span className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Gauge className="size-3.5" aria-hidden="true" />
                {r.difficulty}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" aria-hidden="true" />
                {r.estimatedTime}
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5 font-medium text-primary">
                Open
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}