import { Link } from "@tanstack/react-router";
import { Check, Circle, CircleDot } from "lucide-react";
import { roadmap } from "@/data/workspace";

export function BusinessRoadmap() {
  return (
    <section
      aria-labelledby="roadmap-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <h2 id="roadmap-heading" className="text-lg font-semibold text-ink">
        Business roadmap
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Five milestones from idea to first product — demo progress.
      </p>

      <ol className="mt-6 grid gap-4 md:grid-cols-5">
        {roadmap.map((m, i) => {
          const done = m.progress >= 100;
          const active = !done && m.progress > 0;
          const Icon = done ? Check : active ? CircleDot : Circle;
          return (
            <li key={m.label} className="relative">
              <Link
                to="/vault/$assetId"
                params={{ assetId: m.assetId }}
                className="flex h-full flex-col rounded-2xl border border-border p-4 transition-colors hover:border-primary/40 hover:bg-muted/50"
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`inline-flex size-7 items-center justify-center rounded-full ${
                      done
                        ? "bg-success/15 text-success"
                        : active
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-[0.7rem] uppercase tracking-[0.12em] text-muted-foreground">
                    Step {i + 1}
                  </span>
                </span>
                <span className="mt-3 text-sm font-semibold text-ink">{m.label}</span>
                <span className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {m.description}
                </span>
                <span className="mt-3 flex items-center gap-2 text-[0.7rem] font-medium text-muted-foreground">
                  <span
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
                    role="img"
                    aria-label={`${m.label}: ${m.progress}% complete`}
                  >
                    <span
                      className={`block h-full rounded-full ${done ? "bg-success" : "bg-primary"}`}
                      style={{ width: `${m.progress}%` }}
                    />
                  </span>
                  {m.progress}%
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
