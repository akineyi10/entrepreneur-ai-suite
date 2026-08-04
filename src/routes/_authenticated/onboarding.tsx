import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { OptionGrid } from "@/components/success/OptionGrid";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { buildRoadmap, experienceLevels, memberRoles, primaryGoals } from "@/data/success";
import { useAuth } from "@/hooks/use-auth";
import { useGoals } from "@/lib/queries/user-data";
import { useNotifications, useProfileMutation } from "@/lib/queries/success";

const title = "Guided Onboarding — AI Business Hub™";
const description =
  "Tell us your role, goal and experience level and we'll generate a personalised business roadmap.";

export const Route = createFileRoute("/_authenticated/onboarding")({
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
  component: OnboardingPage,
});

const STEPS = ["Your role", "Your goal", "Your experience", "Your roadmap"] as const;

function OnboardingPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const updateProfile = useProfileMutation();
  const { save: saveGoal } = useGoals();
  const { create: createNotification } = useNotifications();

  const [step, setStep] = useState(0);
  const [role, setRole] = useState<string | null>(profile?.role_label ?? null);
  const [goal, setGoal] = useState<string | null>(profile?.primary_goal ?? null);
  const [level, setLevel] = useState<string | null>(profile?.experience_level ?? null);

  const roadmap = buildRoadmap(goal, level);
  const canAdvance = [Boolean(role), Boolean(goal), Boolean(level), true][step];

  const finish = async () => {
    try {
      await updateProfile.mutateAsync({
        role_label: role,
        primary_goal: goal,
        experience_level: level,
        onboarding_completed_at: new Date().toISOString(),
      });
      if (goal) await saveGoal.mutateAsync({ goal_id: goal, selected: true });
      await createNotification.mutateAsync({
        category: "milestone",
        title: "Your personalised roadmap is ready",
        body: "We've sequenced your first four steps based on your goal and experience level.",
        link: "/dashboard",
      });
      toast.success("Roadmap saved to your workspace");
      void navigate({ to: "/dashboard" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We couldn't save your answers.");
    }
  };

  return (
    <AppShell
      title="Let's personalise your workspace"
      description="Three quick questions, then a roadmap built around your goal."
    >
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl border border-border bg-background p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Step {step + 1} of {STEPS.length} · {STEPS[step]}
            </p>
            <Link to="/dashboard" className="rounded-md text-sm text-muted-foreground hover:underline">
              Skip for now
            </Link>
          </div>
          <Progress
            value={((step + 1) / STEPS.length) * 100}
            className="mt-3 h-1.5"
            aria-label="Onboarding progress"
          />

          <div className="mt-6">
            {step === 0 ? (
              <OptionGrid options={memberRoles} value={role} onChange={setRole} name="Your role" />
            ) : null}
            {step === 1 ? (
              <OptionGrid options={primaryGoals} value={goal} onChange={setGoal} name="Your primary goal" />
            ) : null}
            {step === 2 ? (
              <OptionGrid
                options={experienceLevels}
                value={level}
                onChange={setLevel}
                name="Your experience level"
              />
            ) : null}
            {step === 3 ? (
              <div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Sparkles className="size-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-ink">
                      Your personalised roadmap
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {primaryGoals.find((g) => g.id === goal)?.title} ·{" "}
                      {experienceLevels.find((l) => l.id === level)?.title}
                    </p>
                  </div>
                </div>
                <ol className="mt-5 space-y-3">
                  {roadmap.map((s, i) => (
                    <li
                      key={s.assetId}
                      className="flex gap-4 rounded-2xl border border-border p-4"
                    >
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-display text-sm font-semibold text-primary">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink">{s.label}</p>
                        <p className="text-sm text-muted-foreground">{s.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button
                className="rounded-xl"
                disabled={!canAdvance}
                onClick={() => setStep((s) => s + 1)}
              >
                Continue
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                className="rounded-xl"
                onClick={() => void finish()}
                disabled={updateProfile.isPending}
              >
                <Check className="size-4" aria-hidden="true" />
                {updateProfile.isPending ? "Saving…" : "Save my roadmap"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}