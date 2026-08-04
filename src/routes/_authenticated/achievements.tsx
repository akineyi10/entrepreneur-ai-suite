import { createFileRoute } from "@tanstack/react-router";
import { Trophy } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { LoadingBlock } from "@/components/state/DataStates";
import { AchievementCard } from "@/components/success/AchievementCard";
import { ProgressRing } from "@/components/workspace/ProgressRing";
import { useAchievementEngine } from "@/lib/success/use-achievement-engine";

const title = "Achievements — AI Business Hub™";
const description =
  "Track the badges and milestones you unlock as you build, launch and automate your business.";

export const Route = createFileRoute("/_authenticated/achievements")({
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
  component: AchievementsPage,
});

function AchievementsPage() {
  const { states, unlockedCount, total, isLoading } = useAchievementEngine();
  const percent = Math.round((unlockedCount / total) * 100);

  return (
    <AppShell
      title="Achievements"
      description="Milestones unlock automatically as your progress is saved."
    >
      {isLoading ? (
        <LoadingBlock label="Loading your achievements" />
      ) : (
        <>
          <section
            aria-labelledby="achievements-summary"
            className="flex flex-col items-center gap-6 rounded-2xl border border-border bg-background p-6 shadow-soft sm:flex-row"
          >
            <ProgressRing value={percent} label="Achievements unlocked" caption="unlocked" />
            <div>
              <h2 id="achievements-summary" className="font-display text-lg font-semibold text-ink">
                {unlockedCount} of {total} badges earned
              </h2>
              <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                Badges reflect real activity — completed assets, started systems, streaks and
                purchases. Nothing here is manual.
              </p>
              <p className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground">
                <Trophy className="size-4 text-primary" aria-hidden="true" />
                Next up: {states.find((s) => !s.unlocked)?.title ?? "All badges earned"}
              </p>
            </div>
          </section>

          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {states.map((item) => (
              <AchievementCard key={item.id} item={item} />
            ))}
          </ul>
        </>
      )}
    </AppShell>
  );
}