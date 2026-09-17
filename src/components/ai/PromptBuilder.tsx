import { useState } from "react";
import { Copy, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useLocalStore } from "@/lib/local-store";

interface PromptDraft {
  purpose: string;
  role: string;
  objective: string;
  context: string;
  constraints: string;
  output: string;
}

const empty: PromptDraft = {
  purpose: "",
  role: "",
  objective: "",
  context: "",
  constraints: "",
  output: "",
};

const steps: {
  key: keyof PromptDraft;
  label: string;
  hint: string;
  placeholder: string;
  long?: boolean;
}[] = [
  {
    key: "purpose",
    label: "Purpose",
    hint: "Why does this prompt exist? What business result does it serve?",
    placeholder: "Write launch emails that convert warm subscribers.",
  },
  {
    key: "role",
    label: "Role",
    hint: "Who should the AI act as?",
    placeholder: "A direct-response copywriter for solo founders.",
  },
  {
    key: "objective",
    label: "Objective",
    hint: "The single measurable task.",
    placeholder: "Draft a 4-email launch sequence for a £297 offer.",
  },
  {
    key: "context",
    label: "Context",
    hint: "Business, audience, offer and any facts the AI must use.",
    placeholder: "Audience: freelance designers earning £3–5k/month…",
    long: true,
  },
  {
    key: "constraints",
    label: "Constraints",
    hint: "Tone, length, what to avoid.",
    placeholder: "Plain English, no hype, max 180 words per email.",
    long: true,
  },
  {
    key: "output",
    label: "Output format",
    hint: "Exact shape of the answer.",
    placeholder: "Markdown, one section per email with subject line.",
  },
];

export function buildPrompt(d: PromptDraft): string {
  return [
    `PURPOSE: ${d.purpose || "—"}`,
    `ROLE: You are ${d.role || "—"}`,
    `OBJECTIVE: ${d.objective || "—"}`,
    `CONTEXT: ${d.context || "—"}`,
    `CONSTRAINTS: ${d.constraints || "—"}`,
    `OUTPUT FORMAT: ${d.output || "—"}`,
  ].join("\n\n");
}

export function PromptBuilder() {
  const [draft, setDraft] = useLocalStore<PromptDraft>("aibh.prompt-builder", empty);
  const [step, setStep] = useState(0);
  const current = steps[step]!;
  const filled = steps.filter((s) => draft[s.key].trim().length > 0).length;
  const preview = buildPrompt(draft);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
      <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-ink">PROMPT+ builder</h2>
          <span className="text-xs text-muted-foreground">
            Step {step + 1} of {steps.length}
          </span>
        </div>
        <Progress
          value={(filled / steps.length) * 100}
          aria-label="Prompt completeness"
          className="mt-4 h-1.5"
        />

        <nav aria-label="Prompt steps" className="mt-5 flex flex-wrap gap-2">
          {steps.map((s, i) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setStep(i)}
              aria-current={i === step ? "step" : undefined}
              className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                i === step
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:text-ink"
              }`}
            >
              {s.label}
            </button>
          ))}
        </nav>

        <div className="mt-6">
          <Label htmlFor={`prompt-${current.key}`} className="text-sm font-semibold text-ink">
            {current.label}
          </Label>
          <p className="mt-1 text-sm text-muted-foreground">{current.hint}</p>
          {current.long ? (
            <Textarea
              id={`prompt-${current.key}`}
              rows={5}
              value={draft[current.key]}
              placeholder={current.placeholder}
              onChange={(e) => setDraft({ ...draft, [current.key]: e.target.value })}
              className="mt-3 rounded-xl"
            />
          ) : (
            <Input
              id={`prompt-${current.key}`}
              value={draft[current.key]}
              placeholder={current.placeholder}
              onChange={(e) => setDraft({ ...draft, [current.key]: e.target.value })}
              className="mt-3 min-h-11 rounded-xl"
            />
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="rounded-xl"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            Back
          </Button>
          <Button
            className="rounded-xl"
            disabled={step === steps.length - 1}
            onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
          >
            Next
          </Button>
          <Button
            variant="ghost"
            className="ml-auto rounded-xl"
            onClick={() => {
              setDraft(empty);
              setStep(0);
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-ink p-6 shadow-soft">
        <h2 className="font-display text-lg font-semibold text-background">Generated prompt</h2>
        <p className="mt-1 text-sm text-background/70">
          Autosaved in this browser. Review the prompt before using it in Copilot or another AI model, and verify important outputs.
        </p>
        <pre className="mt-5 max-h-[24rem] overflow-auto whitespace-pre-wrap rounded-xl bg-background/10 p-4 text-sm leading-relaxed text-background">
          {preview}
        </pre>
        <Button
          variant="secondary"
          className="mt-5 rounded-xl"
          onClick={() => {
            void navigator.clipboard
              .writeText(preview)
              .then(() => toast.success("Prompt copied"))
              .catch(() => toast.error("Copy failed"));
          }}
        >
          <Copy className="size-4" aria-hidden="true" />
          Copy prompt
        </Button>
      </section>
    </div>
  );
}