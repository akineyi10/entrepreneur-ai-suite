import { Link } from "@tanstack/react-router";
import { ArrowRight, Bot } from "lucide-react";
import { coachSuggestions } from "@/data/workspace";

export function AiCoachPanel() {
  return (
    <section
      aria-labelledby="coach-heading"
      className="rounded-2xl border border-border bg-ink p-6 shadow-soft"
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex size-10 items-center justify-center rounded-xl bg-background/10 text-background">
          <Bot className="size-4.5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="coach-heading" className="text-lg font-semibold text-background">
            AI Coach
          </h2>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-sky">Preview</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-background/75">
        Hi founder — here is what I would work on next. This is a preview: suggestions are demo
        content and no AI is running yet.
      </p>
      <ul className="mt-5 space-y-2">
        {coachSuggestions.map((s) => (
          <li key={s.label}>
            <Link
              to={s.to}
              className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-background/15 px-4 py-3 text-sm text-background transition-colors hover:bg-background/10"
            >
              <span className="min-w-0">
                <span className="block font-medium">{s.label}</span>
                <span className="block text-xs text-background/60">{s.detail}</span>
              </span>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
