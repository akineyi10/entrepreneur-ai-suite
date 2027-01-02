import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Bot, CheckCircle2, FileText, Phone, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { VoiceCall } from "@/components/ai/VoiceCall";
import { assets } from "@/data/assets";
import { track } from "@/lib/analytics";
import { useBusinessOutputs, useRoadmap } from "@/lib/activation/use-activation";
import { conversationTitle, useConversations, type Conversation } from "@/lib/ai/conversations";
import { buildVoiceSystemInstruction } from "@/lib/ai/provider";
import { makeMessage } from "@/lib/ai/types";
import { useCopilotContext } from "@/lib/ai/use-copilot-context";
import type { VoiceTurn } from "@/lib/ai/live-client";

const title = "Execution Workspace — AI Business Hub™";
const description = "Work through a roadmap milestone step by step and save the business output you create.";

export const Route = createFileRoute("/_authenticated/roadmap/$milestoneId")({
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
  component: WorkspacePage,
});

function WorkspacePage() {
  const { milestoneId } = useParams({ from: "/_authenticated/roadmap/$milestoneId" });
  const navigate = useNavigate();
  const roadmap = useRoadmap();
  const outputs = useBusinessOutputs();
  const copilot = useCopilotContext();
  const [, setConversations] = useConversations();
  const [showVoice, setShowVoice] = useState(false);

  const milestone = roadmap.milestones.find((m) => m.id === milestoneId) ?? null;
  const existing = outputs.outputs.find((o) => o.milestone_id === milestoneId) ?? null;

  const [draft, setDraft] = useState("");
  const [hydratedFor, setHydratedFor] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  // The router reuses this component when moving between milestones, so all
  // per-milestone state is keyed by milestoneId. Without this, the previous
  // step's draft and "Saved at" time leak into the next step's workspace.
  useEffect(() => {
    if (hydratedFor === milestoneId) return;
    setSavedAt(null);
    setShowVoice(false);
    if (!existing) {
      // Outputs may still be loading; only settle once the query has finished.
      if (!outputs.isLoading) {
        setDraft("");
        setHydratedFor(milestoneId);
      }
      return;
    }
setDraft(existing.content);
setHydratedFor(milestoneId);
  }, [existing, hydratedFor, milestoneId, outputs.isLoading]);

    useEffect(() => {
    if (!milestone) return;
    track("next_action_viewed", { milestone_type: milestone.milestone_key });
    if (milestone.status === "not_started") {
      roadmap.setMilestoneStatus.mutate({ id: milestone.id, status: "in_progress" });
    }
    // Only when the milestone identity changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [milestone?.id]);

  const supporting = useMemo(
    () =>
      (milestone?.asset_ids ?? [])
        .map((id) => assets.find((a) => a.id === id))
        .filter((a): a is (typeof assets)[number] => Boolean(a)),
    [milestone],
  );

  if (roadmap.isLoading) {
    return (
      <AppShell title="Execution workspace" description="Loading this step.">
        <LoadingBlock label="Loading this step" />
      </AppShell>
    );
  }

  if (roadmap.error || !milestone) {
    return (
      <AppShell title="Execution workspace" description="Your roadmap step.">
        <ErrorState
          title="We couldn't load this step"
          description="Your progress is safe. Open your roadmap and try again."
          action={
            <Button asChild variant="outline">
              <Link to="/roadmap">Back to roadmap</Link>
            </Button>
          }
        />
      </AppShell>
    );
  }

  const saveOutput = async (announce = true) => {
    if (!draft.trim()) {
      if (announce) toast.error("Add your work before saving.");
      return false;
    }
    // Idempotency guard: a second click while the first save is in flight would
    // otherwise create a duplicate output for the same milestone.
    if (outputs.save.isPending) return false;
    await outputs.save.mutateAsync({
      ...(existing ? { id: existing.id } : {}),
      title: milestone.output_type ?? milestone.title,
      content: draft,
      output_type: milestone.output_type ?? "Business Note",
      roadmap_id: milestone.roadmap_id,
      milestone_id: milestone.id,
    });
    setSavedAt(new Date().toLocaleTimeString());
    if (announce) toast.success("Saved to your business outputs.");
    return true;
  };

  const completeStep = async () => {
    if (roadmap.setMilestoneStatus.isPending || milestone.status === "completed") return;
    if (draft.trim()) await saveOutput(false);
    await roadmap.setMilestoneStatus.mutateAsync({ id: milestone.id, status: "completed" });
    track("next_action_completed", { milestone_type: milestone.milestone_key });
    const next = roadmap.milestones.find((m) => m.position > milestone.position && m.status !== "completed");
    if (!next) track("roadmap_completed", {});
    toast.success("Milestone complete.");
    void navigate(next ? { to: "/roadmap/$milestoneId", params: { milestoneId: next.id } } : { to: "/roadmap" });
  };

  const guidedInstruction = [
    buildVoiceSystemInstruction(
      copilot.context,
      `guided walkthrough of the roadmap step "${milestone.title}"`,
    ),
    "",
    "GUIDED STEP MODE.",
    `You are walking the member through one roadmap step: "${milestone.title}".`,
    `Why this step matters: ${milestone.why_it_matters}`,
    `The step produces a saved output: the member's ${milestone.output_type ?? "business output"}.`,
    "Ask the questions you need, one at a time, using the member's saved facts from your context.",
    "When you have enough, draft the complete output and read it back in full, then ask:",
    '"Shall I put this in your workspace box?" If the member wants changes, make them and read',
    "the draft back again. When the member confirms, your final message must be exactly this:",
    'the words "Here is your confirmed draft:" followed by the complete final draft text, and',
    "nothing after it. Never claim you saved anything — the member saves it in the workspace.",
  ].join("\n");

  const handleGuidedFinish = (turns: VoiceTurn[]) => {
    setShowVoice(false);
    if (turns.length > 0) {
      const transcript: Conversation = {
        id: `conv-${Date.now()}`,
        title: conversationTitle(`Voice: ${milestone.title}`),
        updatedAt: new Date().toISOString(),
        messages: turns.map((t) => makeMessage(t.role, t.content)),
      };
      setConversations((prev) => [transcript, ...prev]);
    }
    const marker = "Here is your confirmed draft:";
    const lastAssistant = [...turns].reverse().find((t) => t.role === "assistant");
    if (lastAssistant && lastAssistant.content.startsWith(marker)) {
      const text = lastAssistant.content.slice(marker.length).trim();
      if (text) {
        setDraft(text);
        toast.success(
          "Your confirmed draft is in the box below — review it, then Save output.",
        );
        return;
      }
    }
    if (turns.length > 0) {
      toast("Call ended. No confirmed draft was produced, so the box below is unchanged.");
    }
  };

  const done = milestone.status === "completed";

  return (
    <AppShell
      title={milestone.title}
      description={`Step ${milestone.position + 1} of ${roadmap.total} on your roadmap`}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <Link to="/roadmap" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:underline">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to roadmap
        </Link>

        <div>
          <Progress
            value={Math.round(((milestone.position + (done ? 1 : 0)) / Math.max(roadmap.total, 1)) * 100)}
            className="h-1.5"
            aria-label={`Step ${milestone.position + 1} of ${roadmap.total}`}
          />
        </div>

        <section aria-labelledby="why" className="border border-border bg-background p-6 shadow-soft">
          <h2 id="why" className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Why this matters
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink">{milestone.why_it_matters}</p>
          <p className="mt-3 text-xs text-muted-foreground">
            Estimated time: {milestone.estimated_minutes} minutes
          </p>
        </section>

        {supporting.length > 0 ? (
          <section aria-labelledby="learn" className="border border-border bg-background p-6 shadow-soft">
            <h2 id="learn" className="flex items-center gap-2 text-sm font-semibold text-ink">
              <BookOpen className="size-4 text-primary" aria-hidden="true" />
              1 — Learn &amp; complete
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Recommended for this step. Open each resource, then bring your answers back here.
            </p>
            <ul className="mt-4 space-y-2">
              {supporting.map((asset) => (
                <li key={asset.id}>
                  <Link
                    to="/vault/$assetId"
                    params={{ assetId: asset.id }}
                    onClick={() => track("asset_opened_from_roadmap", { asset_type: asset.type })}
                    className="flex items-start gap-3 border border-border p-4 transition-colors hover:border-primary/40"
                  >
                    <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span>
                      <span className="block text-sm font-semibold text-ink">{asset.title}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {asset.type} · {asset.id}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="ai" className="border border-border bg-background p-6 shadow-soft">
          <h2 id="ai" className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Bot className="size-4 text-primary" aria-hidden="true" />
            2 — Work with AI
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Ask Copilot for help with this step. It uses your goal, business stage and current milestone as
            context. Review anything AI produces before you save it.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/copilot" onClick={() => track("copilot_opened_from_roadmap", {})}>
                <Sparkles className="size-4" aria-hidden="true" />
                Ask AI Copilot about this step
              </Link>
            </Button>
            {!showVoice ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowVoice(true);
                  track("voice_guided_opened", { milestone_type: milestone.milestone_key });
                }}
              >
                <Phone className="size-4" aria-hidden="true" />
                Talk me through this step
              </Button>
            ) : null}
          </div>
          {showVoice ? (
            <div className="mt-4">
              <VoiceCall
                systemInstruction={guidedInstruction}
                kickoff={`Introduce this step — ${milestone.title} — in one sentence, then ask your first question.`}
                onFinish={handleGuidedFinish}
                onCancel={() => setShowVoice(false)}
              />
            </div>
          ) : null}
        </section>

        <section aria-labelledby="save" className="border border-border bg-background p-6 shadow-soft">
          <h2 id="save" className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Save className="size-4 text-primary" aria-hidden="true" />
            3 — Review &amp; save your {milestone.output_type ?? "output"}
          </h2>
          <Label htmlFor="output" className="mt-4 block">
            Your {milestone.output_type ?? "business output"}
          </Label>
          <Textarea
            id="output"
            rows={10}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write or paste the work you completed for this step. You can edit it later."
            className="mt-2"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={() => void saveOutput()} disabled={outputs.save.isPending}>
              {outputs.save.isPending ? "Saving…" : "Save output"}
            </Button>
            <span aria-live="polite" className="text-xs text-muted-foreground">
              {savedAt ? `Saved at ${savedAt}` : existing ? "A saved version exists" : "Not saved yet"}
            </span>
          </div>
        </section>

        <section className="border border-border bg-background p-6 shadow-soft">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <CheckCircle2 className="size-4 text-primary" aria-hidden="true" />
            4 — Complete this step
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Mark this milestone complete when you've done the work. Completing a step saves your output and
            moves you to the next milestone.
          </p>
          <Button
            className="mt-4"
            onClick={() => void completeStep()}
            disabled={roadmap.setMilestoneStatus.isPending || done}
          >
            {done ? "Milestone completed" : "Complete step"}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </section>
      </div>
    </AppShell>
  );
}
