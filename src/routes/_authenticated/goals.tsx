import { createFileRoute } from "@tanstack/react-router";
import { Check, Target } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { goalOptions } from "@/data/workspace";
import { useLocalStore } from "@/lib/local-store";

const title = "Business Goals — AI Business Hub™";
const description =
  "Choose the business goals you are working toward and track demo progress inside your AI Business Hub workspace.";

export const Route = createFileRoute("/_authenticated/goals")({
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
  component: GoalsPage,
});

interface GoalState {
  selected: string[];
  progress: Record<string, number>;
}

const EMPTY: GoalState = { selected: [], progress: {} };

function GoalsPage() {
  const [state, setState] = useLocalStore<GoalState>("aibh:goals", EMPTY);

  const toggle = (id: string, goalTitle: string) => {
    setState((prev) => {
      const on = prev.selected.includes(id);
      toast(on ? "Goal removed" : "Goal added", { description: goalTitle });
      return {
        selected: on ? prev.selected.filter((g) => g !== id) : [...prev.selected, id],
        progress: prev.progress,
      };
    });
  };

  const setProgress = (id: string, value: number) => {
    setState((prev) => ({ ...prev, progress: { ...prev.progress, [id]: value } }));
  };

  return (
    <AppShell
      title="Business goals"
      description="Pick what you are working toward. Progress is saved in this browser."
    >
      <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
        <span className="size-1.5 rounded-full bg-sky" aria-hidden="true" />
        Demo data — goals are stored locally, not in an account
      </p>

      <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {goalOptions.map((g) => {
          const selected = state.selected.includes(g.id);
          const progress = state.progress[g.id] ?? g.defaultProgress;
          return (
            <li
              key={g.id}
              className={`flex flex-col rounded-2xl border bg-background p-6 shadow-soft transition-colors ${
                selected ? "border-primary/50" : "border-border"
              }`}
            >
              <span
                className={`inline-flex size-10 items-center justify-center rounded-xl ${
                  selected ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                }`}
              >
                {selected ? (
                  <Check className="size-4.5" aria-hidden="true" />
                ) : (
                  <Target className="size-4.5" aria-hidden="true" />
                )}
              </span>
              <h2 className="mt-4 font-display text-lg font-semibold text-ink">{g.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                {g.description}
              </p>

              <label className="mt-5 block text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Progress: {progress}%
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={progress}
                  onChange={(e) => setProgress(g.id, Number(e.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer accent-primary"
                  aria-label={`${g.title} progress`}
                />
              </label>

              <Button
                variant={selected ? "default" : "outline"}
                className="mt-4 rounded-xl"
                onClick={() => toggle(g.id, g.title)}
                aria-pressed={selected}
              >
                {selected ? "Selected goal" : "Choose this goal"}
              </Button>
            </li>
          );
        })}
      </ul>
    </AppShell>
  );
}
