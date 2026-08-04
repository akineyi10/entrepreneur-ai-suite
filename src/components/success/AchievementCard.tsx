import { Award, Lock } from "lucide-react";
import { ProgressRing } from "@/components/workspace/ProgressRing";
import type { AchievementState } from "@/lib/success/use-achievement-engine";

export function AchievementCard({ item }: { item: AchievementState }) {
  return (
    <li
      className={`flex gap-5 rounded-2xl border p-5 shadow-soft transition-colors ${
        item.unlocked ? "border-primary/40 bg-background" : "border-border bg-background"
      }`}
    >
      <ProgressRing
        value={item.progress}
        size={76}
        stroke={7}
        label={`${item.title} progress`}
      />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex size-7 items-center justify-center rounded-lg ${
              item.unlocked ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
            }`}
          >
            {item.unlocked ? (
              <Award className="size-4" aria-hidden="true" />
            ) : (
              <Lock className="size-3.5" aria-hidden="true" />
            )}
          </span>
          <h3 className="font-display text-base font-semibold text-ink">{item.title}</h3>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {item.unlocked ? item.description : item.hint}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          {item.unlocked
            ? item.earnedAt
              ? `Earned ${new Date(item.earnedAt).toLocaleDateString()}`
              : "Earned"
            : "Locked"}
        </p>
      </div>
    </li>
  );
}