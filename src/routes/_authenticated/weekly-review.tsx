import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarRange, Save } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/workspace/ProgressRing";
import { buildRoadmap } from "@/data/success";
import { useAuth } from "@/hooks/use-auth";
import { useWeeklyReviews, weekStartOf } from "@/lib/queries/success";
import { useFavorites, useGoals, useNotes, useProgress } from "@/lib/queries/user-data";

const title = "Weekly Business Review — AI Business Hub™";
const description =
  "A Monday snapshot of what you completed, what moved, and the single next step for the week ahead.";

export const Route = createFileRoute("/_authenticated/weekly-review")({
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
  component: WeeklyReviewPage,
});

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

function WeeklyReviewPage() {
  const { profile } = useAuth();
  const { records } = useProgress();
  const { goals } = useGoals();
  const { notes } = useNotes();
  const { ids: favorites } = useFavorites();
  const { reviews, isLoading, save } = useWeeklyReviews();

  const weekStart = weekStartOf();

  const current = useMemo(() => {
    const since = new Date(`${weekStart}T00:00:00.000Z`).getTime();
    const touched = records.filter((r) => new Date(r.updated_at).getTime() >= since);
    const assetsCompleted = touched.filter(
      (r) => r.entity_type === "asset" && r.progress >= 100,
    ).length;
    const systemsStarted = touched.filter((r) => r.entity_type === "system").length;
    const selected = goals.filter((g) => g.selected);
    const goalsAchieved = selected.filter((g) => g.progress >= 100).length;
    const profileFields = [
      profile?.full_name,
      profile?.business_name,
      profile?.industry,
      profile?.business_stage,
      profile?.primary_goal,
    ].filter(Boolean).length;
    const healthScore = clamp(
      ((profileFields / 5) * 100 +
        clamp((selected.length / 3) * 100) +
        clamp((assetsCompleted / 5) * 100) +
        clamp((favorites.length / 10) * 100) +
        clamp((notes.length / 5) * 100)) /
        5,
    );
    const roadmap = buildRoadmap(profile?.primary_goal ?? null, profile?.experience_level ?? null);
    const nextStep = roadmap[Math.min(assetsCompleted, roadmap.length - 1)]!;
    return { assetsCompleted, systemsStarted, goalsAchieved, healthScore, nextStep };
  }, [records, goals, notes.length, favorites.length, profile, weekStart]);

  const stats = [
    { label: "Assets completed", value: current.assetsCompleted },
    { label: "Systems worked", value: current.systemsStarted },
    { label: "Goals achieved", value: current.goalsAchieved },
    { label: "Notes written", value: notes.length },
  ];

  const onSave = async () => {
    try {
      await save.mutateAsync({
        week_start: weekStart,
        assets_completed: current.assetsCompleted,
        systems_started: current.systemsStarted,
        goals_achieved: current.goalsAchieved,
        health_score: current.healthScore,
        next_step: `${current.nextStep.label} — ${current.nextStep.detail}`,
      });
      toast.success("This week's review is saved");
    } catch {
      toast.error("We couldn't save this review. Please try again.");
    }
  };

  return (
    <AppShell
      title="Weekly business review"
      description={`Week beginning ${new Date(weekStart).toLocaleDateString()}`}
      actions={
        <Button className="rounded-xl" onClick={() => void onSave()} disabled={save.isPending}>
          <Save className="size-4" aria-hidden="true" />
          {save.isPending ? "Saving…" : "Save this week"}
        </Button>
      }
    >
      <section
        aria-labelledby="week-summary"
        className="flex flex-col items-center gap-8 rounded-2xl border border-border bg-background p-6 shadow-soft lg:flex-row"
      >
        <ProgressRing value={current.healthScore} label="Business health score" caption="health" />
        <div className="w-full flex-1">
          <h2 id="week-summary" className="font-display text-lg font-semibold text-ink">
            What moved this week
          </h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-border p-4">
                <dt className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                  {s.label}
                </dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section
        aria-labelledby="next-week"
        className="mt-6 rounded-2xl border border-border bg-brand-soft/50 p-6 shadow-soft"
      >
        <h2 id="next-week" className="font-display text-lg font-semibold text-ink">
          Your next step
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {current.nextStep.label} — {current.nextStep.detail}
        </p>
        <Button asChild className="mt-4 rounded-xl">
          <Link to="/vault/$assetId" params={{ assetId: current.nextStep.assetId }}>
            Open the asset
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </section>

      <section aria-labelledby="review-history" className="mt-6">
        <h2 id="review-history" className="font-display text-lg font-semibold text-ink">
          Past reviews
        </h2>
        <div className="mt-4">
          {isLoading ? (
            <LoadingBlock label="Loading past reviews" />
          ) : reviews.length === 0 ? (
            <EmptyState
              icon={<CalendarRange className="size-5" aria-hidden="true" />}
              title="No saved reviews yet"
              description="Save this week's review and you'll be able to compare week over week."
            />
          ) : (
            <ul className="space-y-3">
              {reviews.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background p-5 shadow-soft"
                >
                  <div>
                    <p className="font-display text-base font-semibold text-ink">
                      Week of {new Date(r.week_start).toLocaleDateString()}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">{r.next_step}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {r.assets_completed} assets · {r.systems_started} systems · health{" "}
                    {r.health_score}%
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </AppShell>
  );
}