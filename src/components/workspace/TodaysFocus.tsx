import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarCheck, Clock, Compass, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { buildRoadmap, primaryGoals } from "@/data/success";
import { useAuth } from "@/hooks/use-auth";
import { activeSystem, recommend } from "@/lib/ai/recommendations";
import { useCopilotContext } from "@/lib/ai/use-copilot-context";
import { useProgress } from "@/lib/queries/user-data";
import { useJourney } from "@/lib/success/use-journey";

/** Personalised "what should I do right now" block for the dashboard. */
export function TodaysFocus() {
  const { profile } = useAuth();
  const { context, progress } = useCopilotContext();
  const { records } = useProgress();
  const journey = useJourney();

  const input = {
    assets: context.assets,
    systems: context.systems,
    goals: context.goals,
    favorites: context.favorites,
    progress,
  };

  const system = activeSystem(input);
  const recs = recommend(input, 6);
  const framework = recs.find((r) => r.type === "Framework") ?? recs[0];
  const worksheet = recs.find((r) => r.type === "Worksheet");
  const prompt = recs.find((r) => r.type === "Prompt");
  const goalTitle =
    primaryGoals.find((g) => g.id === profile?.primary_goal)?.title ?? "No goal set yet";
  const roadmap = buildRoadmap(profile?.primary_goal ?? null, profile?.experience_level ?? null);
  const nextRoadmapStep = roadmap[Math.min(journey.completed, roadmap.length - 1)]!;

  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weeklyTouched = records.filter((r) => new Date(r.updated_at).getTime() >= weekAgo);
  const weeklyCompleted = weeklyTouched.filter((r) => r.progress >= 100).length;
  const weeklyTarget = 5;
  const weeklyPercent = Math.min(100, Math.round((weeklyCompleted / weeklyTarget) * 100));

  const minutes = [framework, worksheet, prompt]
    .filter(Boolean)
    .reduce((sum, r) => sum + (parseInt(r!.estimatedTime, 10) || 20), 0);

  const cards = [
    { label: "Recommended framework", rec: framework },
    { label: "Recommended worksheet", rec: worksheet },
    { label: "Recommended prompt", rec: prompt },
  ].filter((c) => c.rec);

  return (
    <section
      aria-labelledby="todays-focus-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="todays-focus-heading" className="font-display text-lg font-semibold text-ink">
            Today's focus
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Built from your goal, your progress and the recommendation engine.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground">
          <Clock className="size-3.5" aria-hidden="true" />
          About {minutes} min today
        </span>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-border p-5">
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Target className="size-4" aria-hidden="true" />
          </span>
          <p className="mt-3 text-xs uppercase tracking-[0.12em] text-muted-foreground">
            Primary goal
          </p>
          <p className="mt-1 font-display text-base font-semibold text-ink">{goalTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{nextRoadmapStep.detail}</p>
          <Button asChild variant="link" className="mt-2 h-auto p-0 text-sm">
            <Link to="/vault/$assetId" params={{ assetId: nextRoadmapStep.assetId }}>
              {nextRoadmapStep.label}
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="rounded-2xl border border-border p-5">
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Compass className="size-4" aria-hidden="true" />
          </span>
          <p className="mt-3 text-xs uppercase tracking-[0.12em] text-muted-foreground">
            Current business system
          </p>
          <p className="mt-1 font-display text-base font-semibold text-ink">
            {system?.title ?? "Pick a system"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {system?.outcome ?? "Choose a system so your steps get sequenced."}
          </p>
          <Button asChild variant="link" className="mt-2 h-auto p-0 text-sm">
            <Link to="/business-systems">
              Open business systems
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="rounded-2xl border border-border p-5">
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <CalendarCheck className="size-4" aria-hidden="true" />
          </span>
          <p className="mt-3 text-xs uppercase tracking-[0.12em] text-muted-foreground">
            Weekly progress
          </p>
          <p className="mt-1 font-display text-base font-semibold text-ink">
            {weeklyCompleted} of {weeklyTarget} completed
          </p>
          <Progress value={weeklyPercent} className="mt-3 h-1.5" aria-label="Weekly progress" />
          <Button asChild variant="link" className="mt-2 h-auto p-0 text-sm">
            <Link to="/weekly-review">
              See the weekly review
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ink">
            Continue learning — Day {journey.currentDay.day.day}: {journey.currentDay.day.title}
          </p>
          <Button asChild size="sm" variant="outline" className="rounded-xl">
            <Link to="/journey">Open the 7-day journey</Link>
          </Button>
        </div>
        <Progress
          value={journey.percent}
          className="mt-3 h-1.5"
          aria-label="7-day journey progress"
        />
        <p className="mt-2 text-xs text-muted-foreground">
          {journey.completed} of {journey.total} days complete · {journey.currentDay.day.task}
        </p>
      </div>

      {cards.length > 0 ? (
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {cards.map(({ label, rec }) => (
            <li key={label}>
              <Link
                to="/vault/$assetId"
                params={{ assetId: rec!.assetId }}
                className="flex h-full flex-col rounded-2xl border border-border p-5 transition-colors hover:border-primary/40 hover:bg-muted/40"
              >
                <span className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                  {label}
                </span>
                <span className="mt-1 font-display text-base font-semibold text-ink">
                  {rec!.title}
                </span>
                <span className="mt-1 flex-1 text-sm text-muted-foreground">{rec!.reason}</span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {rec!.estimatedTime} · {rec!.difficulty}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}