import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Circle, CircleDot, Compass } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { NextActionCard } from "@/components/activation/NextActionCard";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { track } from "@/lib/analytics";
import { goalLabel, primaryGoalOptions, stageLabel } from "@/lib/activation/catalog";
import { useBusinessProfile, useRoadmap, type MilestoneRecord } from "@/lib/activation/use-activation";

const title = "My Roadmap — AI Business Hub™";
const description =
  "Your personalised business roadmap: milestones, your next action and the resources that support each step.";

export const Route = createFileRoute("/_authenticated/roadmap/")({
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
  component: RoadmapPage,
});

/**  * The roadmap as a journey: milestones as connected points on a path.  * Completed points are filled with a check, the current step is highlighted,  * upcoming steps stay muted. Vertical on small screens, horizontal on wider  * ones. Every point is a link into that milestone's workspace, and the list  * below the diagram carries the same state in text.  */ function RoadmapJourney({   milestones,   currentId, }: {   milestones: MilestoneRecord[];   currentId: string | null; }) {   return (     <nav aria-label="Your roadmap journey" className="mt-8 border border-border bg-background p-5 sm:p-6">       <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">         Your journey       </h2>       <ol className="mt-5 flex flex-col gap-6 sm:flex-row sm:gap-0">         {milestones.map((milestone, index) => {           const done = milestone.status === "completed";           const active = currentId === milestone.id;           const status = done ? "Completed" : active ? "Current step" : "Not started";           return (             <li key={milestone.id} className="relative sm:flex-1">               {index < milestones.length - 1 ? (                 <span                   aria-hidden="true"                   className={`absolute left-[19px] top-11 h-[calc(100%-2.25rem)] w-0.5 sm:left-[calc(50%+26px)] sm:top-[19px] sm:h-0.5 sm:w-[calc(100%-52px)] ${                     done ? "bg-success/60" : "bg-border"                   }`}                 />               ) : null}               <Link                 to="/roadmap/$milestoneId"                 params={{ milestoneId: milestone.id }}                 aria-label={`Step ${milestone.position + 1}: ${milestone.title} — ${status}`}                 className="group relative flex items-start gap-3 sm:flex-col sm:items-center sm:gap-0 sm:text-center"               >                 <span                   className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-transform group-hover:scale-105 ${                     done                       ? "bg-success text-white"                       : active                         ? "bg-primary text-primary-foreground ring-4 ring-primary/25"                         : "bg-muted text-muted-foreground"                   }`}                 >                   {done ? (                     <Check className="size-4" aria-hidden="true" />                   ) : (                     milestone.position + 1                   )}                 </span>                 <span className="min-w-0 sm:mt-3 sm:px-1">                   <span className="block text-xs font-semibold leading-snug text-ink sm:line-clamp-2">                     {milestone.title}                   </span>                   <span className="mt-0.5 block text-[11px] text-muted-foreground">{status}</span>                 </span>               </Link>             </li>           );         })}       </ol>     </nav>   ); }  function RoadmapPage() {
  const { profile: business } = useBusinessProfile();
  const roadmap = useRoadmap();
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    track("roadmap_viewed", {});
  }, []);

  if (roadmap.isLoading) {
    return (
      <AppShell title="My roadmap" description="Your personalised path.">
        <LoadingBlock label="Loading your roadmap" />
      </AppShell>
    );
  }

  if (roadmap.error) {
    return (
      <AppShell title="My roadmap" description="Your personalised path.">
        <ErrorState
          title="We couldn't load your roadmap"
          description="Your progress is safe. Please try again."
          onRetry={() => void roadmap.refetch()}
        />
      </AppShell>
    );
  }

  if (!roadmap.roadmap) {
    return (
      <AppShell title="My roadmap" description="Your personalised path.">
        <EmptyState
          icon={<Compass className="size-5" aria-hidden="true" />}
          title="No roadmap yet"
          description="Let's build your business roadmap. Complete your business setup and choose your primary goal."
          action={
            <Button asChild>
              <Link to="/setup">Create my roadmap</Link>
            </Button>
          }
        />
      </AppShell>
    );
  }

  const changeGoal = async (goalId: string) => {
    try {
      await roadmap.generate.mutateAsync({
        goalId,
        stage: business?.business_stage ?? null,
        title: goalLabel(goalId),
      });
      track("primary_goal_changed", { goal_type: goalId });
      setChanging(false);
      toast.success("New roadmap activated. Your previous roadmap and progress are preserved.");
    } catch {
      toast.error("We couldn't switch your goal. Your current roadmap is unchanged.");
    }
  };

  return (
    <AppShell
      title={roadmap.roadmap.title || goalLabel(roadmap.roadmap.goal_id)}
      description={`${goalLabel(roadmap.roadmap.goal_id)} · ${stageLabel(roadmap.roadmap.business_stage)} stage`}
    >
      {roadmap.current ? (
        <NextActionCard
          milestone={roadmap.current}
          position={roadmap.current.position + 1}
          total={roadmap.total}
        />
      ) : (
        <section className="bg-ink p-7 text-background shadow-soft">
          <h2 className="text-2xl font-semibold">Roadmap complete</h2>
          <p className="mt-3 text-sm text-background/75">
            Every milestone on this roadmap is done. Choose a new primary goal when you're ready — your
            completed work stays saved.
          </p>
        </section>
      )}

      <RoadmapJourney milestones={roadmap.milestones} currentId={roadmap.current?.id ?? null} />      <section aria-labelledby="progress-heading" className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="progress-heading" className="text-xl font-semibold text-ink">
            Roadmap progress
          </h2>
          <p className="text-sm text-muted-foreground">
            {roadmap.completed} of {roadmap.total} milestones completed · {roadmap.percent}%
          </p>
        </div>
        <Progress
          value={roadmap.percent}
          className="mt-3 h-1.5"
          aria-label={`Roadmap progress: ${roadmap.percent}% complete`}
        />

        <ol className="mt-6 space-y-3">
          {roadmap.milestones.map((milestone) => {
            const done = milestone.status === "completed";
            const active = roadmap.current?.id === milestone.id;
            const Icon = done ? Check : active ? CircleDot : Circle;
            return (
              <li key={milestone.id}>
                <Link
                  to="/roadmap/$milestoneId"
                  params={{ milestoneId: milestone.id }}
                  className="flex items-start gap-4 border border-border bg-background p-5 transition-colors hover:border-primary/40"
                >
                  <span
                    className={`mt-0.5 inline-flex size-7 shrink-0 items-center justify-center ${
                      done ? "bg-success/15 text-success" : active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">
                      {milestone.position + 1}. {milestone.title}
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">{milestone.description}</span>
                    <span className="mt-2 block text-xs text-muted-foreground">
                      {done ? "Completed" : active ? "Current step" : "Not started"} ·{" "}
                      {milestone.estimated_minutes} min
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {roadmap.upcoming.length > 0 ? (
        <section aria-labelledby="coming-next" className="mt-8 border-t border-border pt-6">
          <h2 id="coming-next" className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Coming next
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {roadmap.upcoming.map((m) => (
              <li key={m.id}>
                {m.title} · {m.estimated_minutes} min
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="change-goal" className="mt-8 border-t border-border pt-6">
        <h2 id="change-goal" className="text-lg font-semibold text-ink">
          Change your primary goal
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Your current roadmap and every completed milestone are preserved. A new roadmap becomes active for
          the goal you choose.
        </p>
        {changing ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {primaryGoalOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                disabled={roadmap.generate.isPending}
                onClick={() => void changeGoal(option.id)}
                className="min-h-16 border border-border p-4 text-left text-sm font-semibold text-ink transition-colors hover:border-primary/40 disabled:opacity-60"
              >
                {option.label}
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  {option.description}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <Button variant="outline" className="mt-4" onClick={() => setChanging(true)}>
            Choose a different goal
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        )}
      </section>
    </AppShell>
  );
}
