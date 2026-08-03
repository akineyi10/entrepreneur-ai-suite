import { Lightbulb } from "lucide-react";
import type { Insight } from "@/lib/ai/recommendations";

export function InsightCards({ items }: { items: Insight[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((i) => (
        <li key={i.id} className="rounded-2xl border border-border bg-background p-5 shadow-soft">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Lightbulb className="size-4.5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-xs uppercase tracking-[0.12em] text-muted-foreground">{i.label}</p>
          <p className="mt-1 font-display text-lg font-semibold text-ink">{i.value}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{i.detail}</p>
        </li>
      ))}
    </ul>
  );
}