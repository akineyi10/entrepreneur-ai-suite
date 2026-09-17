import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Layers, Signal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { stepAsset, type BusinessSystem } from "@/data/systems";

export function SystemCard({ system }: { system: BusinessSystem }) {
  const headingId = `system-${system.slug}`;

  return (
    <article
      id={system.slug}
      aria-labelledby={headingId}
      className="flex scroll-mt-28 flex-col rounded-2xl border border-border bg-background p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <h3 id={headingId} className="font-display text-xl font-semibold text-ink">
        {system.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{system.summary}</p>

      <dl className="mt-5 grid grid-cols-3 gap-3 text-xs">
        <div className="rounded-xl border border-border p-3">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <Signal className="size-3.5" aria-hidden="true" />
            Difficulty
          </dt>
          <dd className="mt-1 font-semibold text-ink">{system.difficulty}</dd>
        </div>
        <div className="rounded-xl border border-border p-3">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="size-3.5" aria-hidden="true" />
            Time
          </dt>
          <dd className="mt-1 font-semibold text-ink">{system.estimatedTime}</dd>
        </div>
        <div className="rounded-xl border border-border p-3">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <Layers className="size-3.5" aria-hidden="true" />
            Assets
          </dt>
          <dd className="mt-1 font-semibold text-ink">{system.steps.length}</dd>
        </div>
      </dl>

      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Progress</span>
          <span className="font-semibold text-ink">{system.progress}%</span>
        </div>
        <Progress
          value={system.progress}
          aria-label={`${system.title} progress`}
          className="mt-2 h-1.5"
        />
      </div>

      <h4 className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        Included assets
      </h4>
      <ul className="mt-3 flex-1 space-y-2 text-sm">
        {system.steps.map((step, i) => {
          const asset = stepAsset(step);
          return (
            <li key={step.label} className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-primary/10 text-[0.65rem] font-semibold text-primary">
                {i + 1}
              </span>
              {asset ? (
                <Link
                  to="/vault/$assetId"
                  params={{ assetId: asset.id }}
                  className="rounded-md text-muted-foreground hover:text-primary hover:underline"
                >
                  {step.label}
                </Link>
              ) : (
                <span className="text-muted-foreground">{step.label}</span>
              )}
            </li>
          );
        })}
      </ul>

      <Button asChild className="mt-6 rounded-xl">
        <Link to="/vault/$assetId" params={{ assetId: system.steps[0]?.assetId ?? "FW-001" }}>
          Start System
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </Button>
    </article>
  );
}