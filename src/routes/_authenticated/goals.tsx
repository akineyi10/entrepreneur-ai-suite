import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Target } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { primaryGoals } from "@/data/success";
import { useGoals } from "@/lib/queries/user-data";

const title = "Goals & Progress — AI Business Hub™";
const description = "Choose the business outcomes you are working toward and connect them to guided Business Systems.";
const customerGoals = [
  primaryGoals.find((goal) => goal.id === "start-a-business"),
  primaryGoals.find((goal) => goal.id === "grow-revenue"),
  primaryGoals.find((goal) => goal.id === "build-my-brand"),
  primaryGoals.find((goal) => goal.id === "automate-your-business"),
  { id: "scale-operations", title: "Scale Operations", description: "Create repeatable processes, clearer ownership and measurable execution." },
].filter((goal): goal is { id: string; title: string; description: string } => Boolean(goal));

export const Route = createFileRoute("/_authenticated/goals")({
  head: () => ({ meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }] }),
  component: GoalsPage,
});

function GoalsPage() {
  const { goals, isLoading, error, save } = useGoals();
  if (isLoading) return <AppShell title="Goals & Progress" description="Connecting your goals to your account."><LoadingBlock label="Loading your goals" /></AppShell>;
  if (error) return <AppShell title="Goals & Progress" description="Choose the outcomes you are working toward."><ErrorState /></AppShell>;

  return <AppShell title="Goals & Progress" description="Choose an outcome, follow its system, complete the work and measure progress."><ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{customerGoals.map((goal) => { const record = goals.find((item) => item.goal_id === goal.id); const selected = record?.selected ?? false; const progress = record?.progress ?? 0; const update = (patch: { selected?: boolean; progress?: number }) => save.mutate({ goal_id: goal.id, ...patch }, { onSuccess: () => toast.success("Goal saved", { description: goal.title }), onError: () => toast.error("We couldn't save this goal.") }); return <li key={goal.id} className={`flex flex-col border bg-background p-6 shadow-soft ${selected ? "border-primary" : "border-border"}`}><span className={`inline-flex size-10 items-center justify-center rounded-lg ${selected ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"}`}>{selected ? <Check className="size-4" aria-hidden="true" /> : <Target className="size-4" aria-hidden="true" />}</span><h2 className="mt-4 text-lg font-semibold text-ink">{goal.title}</h2><p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{goal.description}</p>{selected && <label className="mt-5 block text-xs font-medium uppercase text-muted-foreground">Progress: {progress}%<input type="range" min={0} max={100} step={5} value={progress} onChange={(event) => update({ progress: Number(event.target.value) })} className="mt-2 h-1.5 w-full cursor-pointer accent-primary" aria-label={`${goal.title} progress`} /></label>}<Button variant={selected ? "outline" : "default"} className="mt-5" onClick={() => update({ selected: !selected })} disabled={save.isPending} aria-pressed={selected}>{selected ? "Remove goal" : "Choose this goal"}</Button>{selected && <Link to="/business-systems" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">Follow a Business System<ArrowRight className="size-4" aria-hidden="true" /></Link>}</li>; })}</ul></AppShell>;
}