import { CheckCircle2, Circle, PlayCircle } from "lucide-react";
import { toast } from "sonner";
import type { Asset } from "@/data/assets";
import { track } from "@/lib/analytics";
import {
  PROGRESS_LABELS,
  PROGRESS_PERCENT,
  progressStateOf,
  type ProgressState,
} from "@/lib/content/asset-experience";
import { useProgress } from "@/lib/queries/user-data";
import { cn } from "@/lib/utils";

const OPTIONS: { value: ProgressState; icon: typeof Circle }[] = [
  { value: "not_started", icon: Circle },
  { value: "in_progress", icon: PlayCircle },
  { value: "completed", icon: CheckCircle2 },
];

/** Three-state progress tracker, reused by every asset detail page. */
export function AssetProgress({ asset }: { asset: Asset }) {
  const { records, save } = useProgress();
  const state = progressStateOf(records, asset.id);

  const setState = (next: ProgressState) => {
    save.mutate(
      {
        entity_type: "asset",
        entity_id: asset.id,
        progress: PROGRESS_PERCENT[next],
        status: next,
      },
      {
        onSuccess: () => {
          track("asset_progress", { asset_id: asset.id, state: next });
          toast.success(`Marked as ${PROGRESS_LABELS[next].toLowerCase()}`);
        },
        onError: (error) =>
          toast.error("Could not save progress", { description: (error as Error).message }),
      },
    );
  };

  return (
    <section
      aria-labelledby="asset-progress-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <h2 id="asset-progress-heading" className="text-lg font-semibold text-ink">
        Your progress
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Track where you are so your dashboard and recommendations stay accurate.
      </p>
      <div role="group" aria-label="Asset progress" className="mt-4 flex flex-wrap gap-2">
        {OPTIONS.map(({ value, icon: Icon }) => (
          <button
            key={value}
            type="button"
            aria-pressed={state === value}
            disabled={save.isPending}
            onClick={() => setState(value)}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              state === value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-primary/40 hover:text-ink",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {PROGRESS_LABELS[value]}
          </button>
        ))}
      </div>
    </section>
  );
}
