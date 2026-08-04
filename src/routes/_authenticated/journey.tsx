import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Clock, Lock, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { LoadingBlock } from "@/components/state/DataStates";
import { ProgressRing } from "@/components/workspace/ProgressRing";
import { Button } from "@/components/ui/button";
import { useJourney } from "@/lib/success/use-journey";

const title = "7-Day Success Journey — AI Business Hub™";
const description =
  "A guided seven day challenge that takes you from business vision to a launch checklist, one focused task a day.";

export const Route = createFileRoute("/_authenticated/journey")({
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
  component: JourneyPage,
});

function JourneyPage() {
  const journey = useJourney();

  const onComplete = async (id: string, dayTitle: string) => {
    try {
      await journey.complete(id);
      toast.success(`${dayTitle} complete — the next day is unlocked`);
    } catch {
      toast.error("We couldn't save that. Please try again.");
    }
  };

  return (
    <AppShell
      title="7-Day Success Journey"
      description="One focused task a day. Finish a day to unlock the next."
    >
      {journey.isLoading ? (
        <LoadingBlock label="Loading your journey" />
      ) : (
        <>
          <section
            aria-labelledby="journey-progress"
            className="flex flex-col items-center gap-6 rounded-2xl border border-border bg-background p-6 shadow-soft sm:flex-row"
          >
            <ProgressRing value={journey.percent} label="Journey progress" caption="complete" />
            <div>
              <h2 id="journey-progress" className="font-display text-lg font-semibold text-ink">
                Day {journey.currentDay.day.day}: {journey.currentDay.day.title}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{journey.currentDay.day.task}</p>
              <p className="mt-3 text-sm text-muted-foreground">
                {journey.completed} of {journey.total} days complete
              </p>
            </div>
          </section>

          <ol className="mt-6 space-y-4">
            {journey.days.map(({ day, complete, unlocked }) => (
              <li
                key={day.id}
                className={`rounded-2xl border p-6 shadow-soft ${
                  complete
                    ? "border-primary/40 bg-background"
                    : unlocked
                      ? "border-border bg-background"
                      : "border-border bg-muted/40"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 gap-4">
                    <span
                      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl font-display text-sm font-semibold ${
                        complete
                          ? "bg-primary text-primary-foreground"
                          : unlocked
                            ? "bg-primary/10 text-primary"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {complete ? (
                        <Check className="size-4" aria-hidden="true" />
                      ) : unlocked ? (
                        day.day
                      ) : (
                        <Lock className="size-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                        Day {day.day}
                      </p>
                      <h3 className="font-display text-base font-semibold text-ink">{day.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {day.task}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="size-3.5" aria-hidden="true" />
                        {day.estimatedTime}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {unlocked ? (
                      <Button asChild variant="outline" size="sm" className="rounded-xl">
                        <Link to="/vault/$assetId" params={{ assetId: day.assetId }}>
                          Open asset
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                      </Button>
                    ) : null}
                    {complete ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="rounded-xl"
                        disabled={journey.isSaving}
                        onClick={() => void journey.reopen(day.id)}
                      >
                        <RotateCcw className="size-4" aria-hidden="true" />
                        Reopen
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        className="rounded-xl"
                        disabled={!unlocked || journey.isSaving}
                        onClick={() => void onComplete(day.id, day.title)}
                      >
                        Mark complete
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </AppShell>
  );
}