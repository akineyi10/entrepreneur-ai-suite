import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Briefcase, FileText } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { track } from "@/lib/analytics";
import {
  assessmentAreas,
  goalLabel,
  maturityStates,
  stageLabel,
  timeframes,
  type AssessmentAreas,
} from "@/lib/activation/catalog";
import { useAssessment, useBusinessOutputs, useBusinessProfile, useRoadmap } from "@/lib/activation/use-activation";

const title = "My Business — AI Business Hub™";
const description = "Your business profile, current goal, roadmap progress, assessment and saved business outputs.";

export const Route = createFileRoute("/_authenticated/my-business")({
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
  component: MyBusinessPage,
});

function MyBusinessPage() {
  const { profile: business, isLoading } = useBusinessProfile();
  const roadmap = useRoadmap();
  const outputs = useBusinessOutputs();
  const assessment = useAssessment();
  const [areas, setAreas] = useState<AssessmentAreas>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (hydrated || !assessment.assessment) return;
    setAreas(assessment.assessment.areas ?? {});
    setHydrated(true);
  }, [assessment.assessment, hydrated]);

  if (isLoading) {
    return (
      <AppShell title="My business" description="Everything AI Business Hub knows about your business.">
        <LoadingBlock label="Loading your business" />
      </AppShell>
    );
  }

  const facts: { label: string; value: string | null }[] = [
    { label: "Business name", value: business?.has_business_name === false ? "Not chosen yet" : business?.business_name ?? null },
    { label: "Industry", value: business?.industry ?? null },
    { label: "Business stage", value: business?.business_stage ? stageLabel(business.business_stage) : null },
    { label: "Target customer", value: business?.target_customer ?? null },
    { label: "Primary offer", value: business?.primary_offer ?? null },
    { label: "Primary goal", value: business?.primary_objective ? goalLabel(business.primary_objective) : null },
    {
      label: "Target timeframe",
      value: business?.target_timeframe
        ? (timeframes.find((t) => t.id === business.target_timeframe)?.label ?? business.target_timeframe)
        : null,
    },
    { label: "Biggest obstacle", value: business?.biggest_obstacle ?? null },
  ];

  const saveAssessment = async (complete: boolean) => {
    try {
      if (!assessment.assessment) track("assessment_started", {});
      await assessment.save.mutateAsync({ areas, complete });
      toast.success(complete ? "Assessment saved." : "Progress saved.");
    } catch {
      toast.error("We couldn't save your assessment. Please try again.");
    }
  };

  return (
    <AppShell title="My business" description="Your profile, goal, roadmap and saved business outputs.">
      <div className="space-y-8">
        <section aria-labelledby="profile-heading" className="border border-border bg-background p-6 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2 id="profile-heading" className="text-lg font-semibold text-ink">
              Business profile
            </h2>
            <Button asChild variant="outline">
              <Link to="/setup">Edit business setup</Link>
            </Button>
          </div>
          {business ? (
            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              {facts.map((fact) => (
                <div key={fact.label} className="border-l-2 border-border pl-4">
                  <dt className="text-xs text-muted-foreground">{fact.label}</dt>
                  <dd className="mt-1 text-sm text-ink">
                    {fact.value ?? <span className="text-muted-foreground">Not added yet</span>}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <EmptyState
              icon={<Briefcase className="size-5" aria-hidden="true" />}
              title="Your business profile is empty"
              description="Tell us a little about your business so AI Business Hub can build your personalised roadmap."
              action={
                <Button asChild>
                  <Link to="/setup">Start business setup</Link>
                </Button>
              }
            />
          )}
        </section>

        <section aria-labelledby="roadmap-heading" className="border border-border bg-background p-6 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2 id="roadmap-heading" className="text-lg font-semibold text-ink">
              Current goal &amp; roadmap
            </h2>
            {roadmap.roadmap ? (
              <Button asChild variant="outline">
                <Link to="/roadmap">
                  View roadmap
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            ) : null}
          </div>
          {roadmap.roadmap ? (
            <>
              <p className="mt-4 text-sm font-semibold text-ink">{goalLabel(roadmap.roadmap.goal_id)}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {roadmap.completed} of {roadmap.total} milestones completed
              </p>
              <Progress
                value={roadmap.percent}
                className="mt-3 h-1.5"
                aria-label={`Roadmap progress: ${roadmap.percent}% complete`}
              />
            </>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No roadmap yet. Complete your business setup and choose a primary goal to create one.
            </p>
          )}
        </section>

        <section aria-labelledby="assessment-heading" className="border border-border bg-background p-6 shadow-soft">
          <h2 id="assessment-heading" className="text-lg font-semibold text-ink">
            Business assessment
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Rate where each part of your business stands today. Your answers help sequence recommendations —
            there is no score and nothing is shared.
          </p>
          <div className="mt-5 space-y-5">
            {assessmentAreas.map((area) => (
              <fieldset key={area.id}>
                <legend className="text-sm font-semibold text-ink">{area.label}</legend>
                <p className="text-xs text-muted-foreground">{area.question}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {maturityStates.map((state) => (
                    <button
                      key={state.id}
                      type="button"
                      aria-pressed={areas[area.id] === state.id}
                      onClick={() => setAreas((prev) => ({ ...prev, [area.id]: state.id }))}
                      className={`min-h-11 border px-3.5 py-2 text-sm transition-colors ${
                        areas[area.id] === state.id
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border text-ink hover:border-primary/40"
                      }`}
                    >
                      {state.label}
                    </button>
                  ))}
                </div>
                {areas[area.id] && areas[area.id] !== "optimizing" ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    To improve: {area.improve}
                  </p>
                ) : null}
              </fieldset>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={() => void saveAssessment(true)} disabled={assessment.save.isPending}>
              {assessment.save.isPending ? "Saving…" : "Save assessment"}
            </Button>
            <Button variant="outline" onClick={() => void saveAssessment(false)} disabled={assessment.save.isPending}>
              Save progress
            </Button>
          </div>
        </section>

        <section aria-labelledby="outputs-heading" className="border border-border bg-background p-6 shadow-soft">
          <h2 id="outputs-heading" className="text-lg font-semibold text-ink">
            Saved business outputs
          </h2>
          {outputs.outputs.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {outputs.outputs.map((output) => (
                <li key={output.id} className="border border-border p-4">
                  <p className="text-sm font-semibold text-ink">{output.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {output.output_type} · updated {new Date(output.updated_at).toLocaleDateString()}
                  </p>
                  <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-muted-foreground">
                    {output.content}
                  </p>
                  {output.milestone_id ? (
                    <Link
                      to="/roadmap/$milestoneId"
                      params={{ milestoneId: output.milestone_id }}
                      className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
                    >
                      Open the step that created this
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<FileText className="size-5" aria-hidden="true" />}
              title="No saved outputs yet"
              description="Your business documents will appear here as you complete your roadmap."
              action={
                <Button asChild variant="outline">
                  <Link to="/roadmap">Open my roadmap</Link>
                </Button>
              }
            />
          )}
        </section>
      </div>
    </AppShell>
  );
}
