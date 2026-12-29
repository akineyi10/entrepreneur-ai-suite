import { useRef, useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Gauge,
  Loader2,
  Quote,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { validateIdea, type ValidatorScore } from "@/utils/validator.functions";

const title = "Idea Validator — AI Business Hub™";
const description =
  "Get a clear-eyed score on your business idea in about two minutes — what's strong, what's risky, and what to do next.";

export const Route = createFileRoute("/_authenticated/idea-validator")({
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
  component: IdeaValidatorPage,
});

// Kept in sync with HOURS_OPTIONS / BUDGET_OPTIONS in validator.functions.ts.
const HOURS_OPTIONS = ["Under 5 hrs/week", "5–10 hrs/week", "10–20 hrs/week", "20+ hrs/week"];
const BUDGET_OPTIONS = ["$0", "Under $100", "$100–$500", "$500+"];

const DIMENSIONS_SUMMARY = [
  { label: "Demand", points: 25 },
  { label: "Ability to Pay", points: 20 },
  { label: "Unfair Advantage", points: 20 },
  { label: "Speed to First Sale", points: 20 },
  { label: "Fit With Your Life", points: 15 },
];

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function verdictTone(score: number): string {
  if (score >= 80) return "border-emerald-600/40 bg-emerald-600/10 text-emerald-700";
  if (score >= 60) return "border-primary/40 bg-primary/5 text-primary";
  if (score >= 40) return "border-amber-500/40 bg-amber-500/10 text-amber-700";
  return "border-rose-600/40 bg-rose-600/10 text-rose-700";
}

function ScoreReport({ result }: { result: ValidatorScore }) {
  return (
    <section aria-labelledby="validator-result-heading" className="space-y-6">
      <div className="flex flex-wrap items-center gap-6 border border-border bg-background p-6 shadow-soft">
        <div>
          <p className="text-xs font-semibold uppercase text-muted-foreground">Your score</p>
          <p className="mt-1 font-display text-6xl font-bold leading-none text-ink">
            {result.score}
            <span className="text-2xl font-semibold text-muted-foreground"> / 100</span>
          </p>
        </div>
        <div className="min-w-56 flex-1">
          <span
            className={`inline-block border px-3 py-1 text-sm font-semibold ${verdictTone(result.score)}`}
          >
            {result.verdict}
          </span>
          {result.verdictSummary ? (
            <p className="mt-3 text-sm leading-relaxed text-ink">{result.verdictSummary}</p>
          ) : null}
          <p className="mt-1 text-sm text-muted-foreground">{result.verdictGuidance}</p>
        </div>
      </div>

      <div className="border border-border bg-background p-6 shadow-soft">
        <h3 id="validator-result-heading" className="text-lg font-semibold text-ink">
          Score breakdown
        </h3>
        <ul className="mt-4 space-y-5">
          {result.breakdown.map((dimension) => (
            <li key={dimension.key}>
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-sm font-semibold text-ink">{dimension.label}</p>
                <p className="text-sm font-semibold text-ink">
                  {dimension.score}
                  <span className="font-normal text-muted-foreground"> / {dimension.max}</span>
                </p>
              </div>
              <Progress
                value={(dimension.score / dimension.max) * 100}
                className="mt-2 h-2"
                aria-label={`${dimension.label}: ${dimension.score} of ${dimension.max}`}
              />
              {dimension.reason ? (
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {dimension.reason}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-border bg-background p-6 shadow-soft">
          <h3 className="text-lg font-semibold text-ink">Top strengths</h3>
          {result.strengths.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {result.strengths.map((strength, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No standout strengths yet — the fixes below are where this idea grows.
            </p>
          )}
        </div>

        <div className="border border-border bg-background p-6 shadow-soft">
          <h3 className="text-lg font-semibold text-ink">Top risks — and their fixes</h3>
          {result.risks.length > 0 ? (
            <ul className="mt-4 space-y-4">
              {result.risks.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>
                    <span className="font-semibold text-ink">{item.risk}</span>
                    {item.fix ? (
                      <span className="mt-1 block text-muted-foreground">
                        <span className="font-semibold text-ink">Fix:</span> {item.fix}
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No major risks named. Stay honest with your Stage 2 test — the market gets the final say.
            </p>
          )}
        </div>
      </div>

      <div className="bg-ink p-6 shadow-soft">
        <p className="text-xs font-semibold uppercase text-sky">Your one next action</p>
        <p className="mt-2 text-lg font-semibold leading-relaxed text-background">
          {result.nextAction}
        </p>
        <p className="mt-2 text-sm text-background/75">
          One concrete step, doable within 7 days. Do this before anything else.
        </p>
      </div>

      {result.snapshotStarter ? (
        <figure className="border-l-2 border-primary bg-muted/40 p-5">
          <Quote className="size-4 text-primary" aria-hidden="true" />
          <blockquote className="mt-2 text-base italic leading-relaxed text-ink">
            {result.snapshotStarter}
          </blockquote>
          <figcaption className="mt-2 text-xs text-muted-foreground">
            Your Snapshot starter — refine it in Stage 1, Lesson 6.
          </figcaption>
        </figure>
      ) : null}

      <p className="text-xs leading-relaxed text-muted-foreground">
        A score is a thinking tool, not a promise. It shows where an idea is strong and where it is
        weak before you spend money on it — it never guarantees income or success. You stay the
        decision-maker.
      </p>
    </section>
  );
}

function IdeaValidatorPage() {
  const [idea, setIdea] = useState("");
  const [problem, setProblem] = useState("");
  const [targetCustomer, setTargetCustomer] = useState("");
  const [demandEvidence, setDemandEvidence] = useState("");
  const [priceIdea, setPriceIdea] = useState("");
  const [howToSell, setHowToSell] = useState("");
  const [skills, setSkills] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState(HOURS_OPTIONS[1]!);
  const [budget, setBudget] = useState(BUDGET_OPTIONS[1]!);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ValidatorScore | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const canSubmit =
    idea.trim() &&
    problem.trim() &&
    targetCustomer.trim() &&
    demandEvidence.trim() &&
    priceIdea.trim() &&
    skills.trim() &&
    !pending;

  async function handleSubmit() {
    if (!canSubmit) return;
    setPending(true);
    setError(null);
    try {
      const response = await validateIdea({
        data: {
          idea: idea.trim(),
          problem: problem.trim(),
          targetCustomer: targetCustomer.trim(),
          demandEvidence: demandEvidence.trim(),
          priceIdea: priceIdea.trim(),
          howToSell: howToSell.trim() ? howToSell.trim() : undefined,
          skills: skills.trim(),
          hoursPerWeek,
          budget,
        },
      });
      if ("error" in response) {
        setError(response.error);
        setResult(null);
      } else {
        setResult(response.result);
        requestAnimationFrame(() => {
          resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    } catch {
      setError("Something went wrong while scoring your idea. Please try again.");
      setResult(null);
    } finally {
      setPending(false);
    }
  }

  function handleReset() {
    setResult(null);
    setError(null);
    setIdea("");
    setProblem("");
    setTargetCustomer("");
    setDemandEvidence("");
    setPriceIdea("");
    setHowToSell("");
    setSkills("");
  }

  return (
    <AppShell
      title="Idea Validator"
      description="Get a clear-eyed score on your business idea in about two minutes — what's strong, what's risky, and what to do next."
    >
      <div className="space-y-8">
        <section aria-labelledby="validator-how" className="border border-border bg-background p-6 shadow-soft">
          <div className="flex items-start gap-3">
            <Gauge className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <h2 id="validator-how" className="text-lg font-semibold text-ink">
                How it works
              </h2>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                Describe one idea honestly. The Validator scores it on five dimensions, using only
                the evidence you give it — vague answers score low, and the report tells you exactly
                what would raise them. Run your top 3–5 ideas from Stage 1 and compare.
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {DIMENSIONS_SUMMARY.map((d) => (
                  <li
                    key={d.label}
                    className="border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-ink"
                  >
                    {d.label} · {d.points} pts
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="validator-form-heading" className="border border-border bg-background p-6 shadow-soft">
          <h2 id="validator-form-heading" className="text-lg font-semibold text-ink">
            Score my idea
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            All fields are required except “How you would sell it”. Be specific — the Validator can
            only judge the evidence you give it.
          </p>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div className="lg:col-span-2">
              <Field
                id="idea"
                label="Your idea, in one sentence"
                hint="Example: “A done-for-you service that sets up booking pages for independent barbers who book clients through messy DMs.”"
              >
                <Textarea
                  id="idea"
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  placeholder="What is the idea, in plain words?"
                  rows={2}
                  maxLength={600}
                />
              </Field>
            </div>

            <Field
              id="problem"
              label="The problem it solves"
              hint="What painful or costly problem does it fix? How often does it happen, and what does it cost them?"
            >
              <Textarea
                id="problem"
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                placeholder="The problem, and why it hurts"
                rows={3}
                maxLength={2000}
              />
            </Field>

            <Field
              id="targetCustomer"
              label="Who has this problem?"
              hint="Be specific — a group you can picture. “Everyone” scores low, because it usually means no one in particular."
            >
              <Textarea
                id="targetCustomer"
                value={targetCustomer}
                onChange={(e) => setTargetCustomer(e.target.value)}
                placeholder="Exactly who is this for?"
                rows={3}
                maxLength={600}
              />
            </Field>

            <Field
              id="demandEvidence"
              label="Evidence of demand"
              hint="What have you actually seen? People complaining, asking for help, paying for alternatives, search or community chatter. “I think people will love it” is not evidence — say so if you have none yet."
            >
              <Textarea
                id="demandEvidence"
                value={demandEvidence}
                onChange={(e) => setDemandEvidence(e.target.value)}
                placeholder="What shows people already want this?"
                rows={3}
                maxLength={2000}
              />
            </Field>

            <Field
              id="skills"
              label="Your relevant skills & assets"
              hint="Job skills, experience, community, language, location, story — anything that gives you a head start on this idea. (Tip: reuse your Skills & Assets Inventory from Lesson 3.)"
            >
              <Textarea
                id="skills"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="Why are you the right person for this?"
                rows={3}
                maxLength={2000}
              />
            </Field>

            <Field
              id="priceIdea"
              label="What would you charge?"
              hint="A rough number is fine — the Validator judges whether it's believable for this customer."
            >
              <Input
                id="priceIdea"
                value={priceIdea}
                onChange={(e) => setPriceIdea(e.target.value)}
                placeholder="e.g. $199 one-time + $29/month"
                maxLength={300}
              />
            </Field>

            <Field
              id="howToSell"
              label="How you would sell it (optional)"
              hint="Product, service, or knowledge/access — and how the very first sale would happen."
            >
              <Input
                id="howToSell"
                value={howToSell}
                onChange={(e) => setHowToSell(e.target.value)}
                placeholder="e.g. Service — first sale to barbers I already know"
                maxLength={2000}
              />
            </Field>

            <Field id="hours" label="Hours you can give it each week">
              <Select value={hoursPerWeek} onValueChange={setHoursPerWeek}>
                <SelectTrigger id="hours">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HOURS_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field id="budget" label="Starting budget">
              <Select value={budget} onValueChange={setBudget}>
                <SelectTrigger id="budget">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BUDGET_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          {error ? (
            <p role="alert" className="mt-5 border border-rose-600/40 bg-rose-600/10 px-4 py-3 text-sm text-rose-700">
              {error}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => void handleSubmit()} disabled={!canSubmit}>
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Scoring your idea…
                </>
              ) : (
                <>
                  <Sparkles className="size-4" aria-hidden="true" />
                  Score My Idea
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </Button>
            {result ? (
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="size-4" aria-hidden="true" />
                Score another idea
              </Button>
            ) : null}
          </div>
        </section>

        <div ref={resultsRef} className="scroll-mt-6">
          {result ? <ScoreReport result={result} /> : null}
        </div>
      </div>
    </AppShell>
  );
}
