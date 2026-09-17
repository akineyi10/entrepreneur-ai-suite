import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { track } from "@/lib/analytics";
import {
  businessStages,
  goalLabel,
  industries,
  primaryGoalOptions,
  qualificationQuestions,
  timeframes,
} from "@/lib/activation/catalog";
import { useBusinessProfile, useRoadmap } from "@/lib/activation/use-activation";
import { useProfileMutation } from "@/lib/queries/success";
import { useGoals } from "@/lib/queries/user-data";

const title = "Business Setup — AI Business Hub™";
const description =
  "Tell us about your business so AI Business Hub can build a personalised roadmap around your primary goal.";

export const Route = createFileRoute("/_authenticated/setup")({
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
  component: SetupPage,
});

const STEPS = ["Your business", "Customer & offer", "Your goal", "A few specifics", "Your roadmap"] as const;

function OptionButton({
  selected,
  title: label,
  description: help,
  onClick,
}: {
  selected: boolean;
  title: string;
  description?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`min-h-16 w-full border p-4 text-left transition-colors ${
        selected
          ? "border-primary bg-primary/5 text-primary"
          : "border-border bg-background text-ink hover:border-primary/40"
      }`}
    >
      <span className="flex items-center gap-2 text-sm font-semibold">
        {selected ? <CheckCircle2 className="size-4" aria-hidden="true" /> : null}
        {label}
      </span>
      {help ? <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{help}</span> : null}
    </button>
  );
}

function SetupPage() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { profile: business, save } = useBusinessProfile();
  const roadmap = useRoadmap();
  const updateProfile = useProfileMutation();
  const { save: saveGoal } = useGoals();

  const [step, setStep] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [generated, setGenerated] = useState(false);

  const [businessName, setBusinessName] = useState("");
  const [noName, setNoName] = useState(false);
  const [industry, setIndustry] = useState<string | null>(null);
  const [stage, setStage] = useState<string | null>(null);
  const [targetCustomer, setTargetCustomer] = useState("");
  const [primaryOffer, setPrimaryOffer] = useState("");
  const [goal, setGoal] = useState<string | null>(null);
  const [qualification, setQualification] = useState<Record<string, string>>({});
  const [obstacle, setObstacle] = useState("");
  const [timeframe, setTimeframe] = useState<string | null>(null);

  useEffect(() => {
    track("onboarding_started", {});
  }, []);

  // Pre-fill from anything the customer already told us. Never overwrite their input.
  useEffect(() => {
    if (hydrated || !business) return;
    setBusinessName(business.business_name ?? profile?.business_name ?? "");
    setNoName(business.has_business_name === false);
    setIndustry(business.industry ?? profile?.industry ?? null);
    setStage(business.business_stage ?? profile?.business_stage ?? null);
    setTargetCustomer(business.target_customer ?? "");
    setPrimaryOffer(business.primary_offer ?? "");
    setGoal(business.primary_objective ?? profile?.primary_goal ?? null);
    setQualification(business.qualification ?? {});
    setObstacle(business.biggest_obstacle ?? "");
    setTimeframe(business.target_timeframe ?? null);
    setHydrated(true);
  }, [business, profile, hydrated]);

  const questions = goal ? (qualificationQuestions[goal] ?? []) : [];
  const canAdvance = [
    Boolean((businessName.trim() || noName) && industry && stage),
    targetCustomer.trim().length > 0,
    Boolean(goal),
    true,
    true,
  ][step];

  const persist = async () => {
    await save.mutateAsync({
      business_name: noName ? null : businessName.trim() || null,
      has_business_name: !noName,
      industry,
      business_stage: stage,
      target_customer: targetCustomer.trim() || null,
      primary_offer: primaryOffer.trim() || null,
      primary_objective: goal,
      qualification,
      biggest_obstacle: obstacle.trim() || null,
      target_timeframe: timeframe,
      setup_completed_at: new Date().toISOString(),
    });
    // Keep the existing account profile in sync (non-destructive).
    await updateProfile.mutateAsync({
      business_name: noName ? null : businessName.trim() || null,
      industry,
      business_stage: stage,
      primary_goal: goal,
      onboarding_completed_at: profile?.onboarding_completed_at ?? new Date().toISOString(),
    });
    if (goal) await saveGoal.mutateAsync({ goal_id: goal, selected: true });
  };

  const buildRoadmap = async () => {
    try {
      await persist();
      track("primary_goal_selected", { goal_type: goal ?? undefined });
      track("goal_qualification_completed", { goal_type: goal ?? undefined });
      await roadmap.generate.mutateAsync({
        goalId: goal!,
        stage,
        title: `${goalLabel(goal)}${businessName.trim() && !noName ? ` — ${businessName.trim()}` : ""}`,
      });
      setGenerated(true);
      setStep(4);
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message === "no-mapping") {
        toast.error("We're preparing the best path for this goal. Your answers are saved.");
        void navigate({ to: "/dashboard" });
        return;
      }
      toast.error("We couldn't build your roadmap just yet. Your answers are saved — please try again.");
    }
  };

  /** Saves profile edits without touching an existing roadmap or its progress. */
  const saveOnly = async () => {
    try {
      await persist();
      toast.success("Your business details are saved. Your current roadmap and progress are unchanged.");
      void navigate({ to: "/roadmap" });
    } catch {
      toast.error("We couldn't save your changes. Please try again.");
    }
  };

  const hasActiveRoadmap = Boolean(roadmap.roadmap);
  const pending = save.isPending || roadmap.generate.isPending;
  const first = roadmap.milestones[0];

  return (
    <AppShell
      title="Business setup"
      description="A few questions so your roadmap fits your business, not a generic template."
    >
      <div className="mx-auto max-w-3xl">
        <div className="border border-border bg-background p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Step {step + 1} of {STEPS.length} · {STEPS[step]}
            </p>
            <Link to="/dashboard" className="text-sm text-muted-foreground hover:underline">
              Finish later
            </Link>
          </div>
          <Progress value={((step + 1) / STEPS.length) * 100} className="mt-3 h-1.5" aria-label="Setup progress" />

          <div className="mt-6 space-y-6">
            {step === 0 ? (
              <>
                <div>
                  <Label htmlFor="business-name">Business name</Label>
                  <Input
                    id="business-name"
                    value={businessName}
                    disabled={noName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Your business or working name"
                    className="mt-2"
                  />
                  <label className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={noName}
                      onChange={(e) => setNoName(e.target.checked)}
                      className="size-4"
                    />
                    I haven't chosen a business name yet.
                  </label>
                </div>
                <fieldset>
                  <legend className="text-sm font-semibold text-ink">Industry</legend>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {industries.map((option) => (
                      <OptionButton
                        key={option.id}
                        selected={industry === option.id}
                        title={option.label}
                        onClick={() => setIndustry(option.id)}
                      />
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="text-sm font-semibold text-ink">Business stage</legend>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {businessStages.map((option) => (
                      <OptionButton
                        key={option.id}
                        selected={stage === option.id}
                        title={option.label}
                        {...(option.description ? { description: option.description } : {})}
                        onClick={() => setStage(option.id)}
                      />
                    ))}
                  </div>
                </fieldset>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <div>
                  <Label htmlFor="target-customer">Who are you trying to serve?</Label>
                  <Textarea
                    id="target-customer"
                    value={targetCustomer}
                    onChange={(e) => setTargetCustomer(e.target.value)}
                    rows={3}
                    placeholder="For example: independent consultants who bill by the hour and want productised services."
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="primary-offer">
                    What do you sell, or what are you thinking of selling? (optional)
                  </Label>
                  <Textarea
                    id="primary-offer"
                    value={primaryOffer}
                    onChange={(e) => setPrimaryOffer(e.target.value)}
                    rows={3}
                    placeholder="If you're still at idea stage, describe the idea in a sentence."
                    className="mt-2"
                  />
                </div>
              </>
            ) : null}

            {step === 2 ? (
              <fieldset>
                <legend className="text-sm font-semibold text-ink">
                  What do you want AI Business Hub to help you accomplish first?
                </legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {primaryGoalOptions.map((option) => (
                    <OptionButton
                      key={option.id}
                      selected={goal === option.id}
                      title={option.label}
                      {...(option.description ? { description: option.description } : {})}
                      onClick={() => setGoal(option.id)}
                    />
                  ))}
                </div>
              </fieldset>
            ) : null}

            {step === 3 ? (
              <>
                {questions.map((q) => (
                  <div key={q.id}>
                    <Label htmlFor={`q-${q.id}`}>{q.question}</Label>
                    {q.options ? (
                      <div className="mt-2 flex flex-wrap gap-2" id={`q-${q.id}`}>
                        {q.options.map((option) => (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={qualification[q.id] === option}
                            onClick={() => setQualification((prev) => ({ ...prev, [q.id]: option }))}
                            className={`min-h-11 border px-3.5 py-2 text-sm transition-colors ${
                              qualification[q.id] === option
                                ? "border-primary bg-primary/5 text-primary"
                                : "border-border text-ink hover:border-primary/40"
                            }`}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <Input
                        id={`q-${q.id}`}
                        value={qualification[q.id] ?? ""}
                        onChange={(e) =>
                          setQualification((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        className="mt-2"
                      />
                    )}
                  </div>
                ))}
                <div>
                  <Label htmlFor="obstacle">What's the biggest obstacle right now? (optional)</Label>
                  <Input
                    id="obstacle"
                    value={obstacle}
                    onChange={(e) => setObstacle(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <fieldset>
                  <legend className="text-sm font-semibold text-ink">Target timeframe</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {timeframes.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={timeframe === option.id}
                        onClick={() => setTimeframe(option.id)}
                        className={`min-h-11 border px-3.5 py-2 text-sm transition-colors ${
                          timeframe === option.id
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-border text-ink hover:border-primary/40"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </>
            ) : null}

            {step === 4 ? (
              <div>
                <span className="inline-flex size-10 items-center justify-center bg-primary/10 text-primary">
                  <Sparkles className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-xl font-semibold text-ink">Your business roadmap is ready</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  We've created a starting path based on your business stage and primary goal.
                </p>
                <dl className="mt-5 grid gap-4 sm:grid-cols-3">
                  <div className="border-l-2 border-primary pl-4">
                    <dt className="text-xs text-muted-foreground">Primary goal</dt>
                    <dd className="mt-1 text-sm font-semibold text-ink">{goalLabel(goal)}</dd>
                  </div>
                  <div className="border-l-2 border-sky pl-4">
                    <dt className="text-xs text-muted-foreground">Milestones</dt>
                    <dd className="mt-1 text-sm font-semibold text-ink">{roadmap.total}</dd>
                  </div>
                  <div className="border-l-2 border-border pl-4">
                    <dt className="text-xs text-muted-foreground">First action</dt>
                    <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink">
                      <Clock className="size-3.5" aria-hidden="true" />
                      {first?.estimated_minutes ?? 20} min
                    </dd>
                  </div>
                </dl>
                {first ? (
                  <p className="mt-5 border border-border p-4 text-sm text-ink">
                    <span className="font-semibold">First milestone:</span> {first.title} — {first.description}
                  </p>
                ) : null}
                <div className="mt-6 flex flex-wrap gap-3">
                  {first ? (
                    <Button asChild>
                      <Link to="/roadmap/$milestoneId" params={{ milestoneId: first.id }}>
                        Start my first action
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  ) : null}
                  <Button asChild variant="outline">
                    <Link to="/roadmap">View full roadmap</Link>
                  </Button>
                </div>
              </div>
            ) : null}
          </div>

          {step === 3 && hasActiveRoadmap ? (
            <p className="mt-8 border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
              You already have an active roadmap. Save your changes to keep it and every completed step, or
              refresh it to build a new roadmap from your updated answers. Refreshing keeps your previous
              roadmap and completed work in your history.
            </p>
          ) : null}

          {step < 4 ? (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back
              </Button>
              {step < 3 ? (
                <Button disabled={!canAdvance} onClick={() => setStep((s) => s + 1)}>
                  Continue
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {hasActiveRoadmap ? (
                    <Button variant="outline" onClick={() => void saveOnly()} disabled={pending || !goal}>
                      {save.isPending ? "Saving…" : "Save & keep current roadmap"}
                    </Button>
                  ) : null}
                  <Button onClick={() => void buildRoadmap()} disabled={pending || !goal}>
                    {pending
                      ? "Building your roadmap…"
                      : hasActiveRoadmap
                        ? "Refresh my roadmap"
                        : "Create my roadmap"}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          ) : null}
          {generated ? <p className="sr-only" role="status">Your roadmap has been created.</p> : null}
        </div>
      </div>
    </AppShell>
  );
}
