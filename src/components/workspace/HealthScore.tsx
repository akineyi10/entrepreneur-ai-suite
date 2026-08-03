import { healthCategories, healthScore } from "@/data/workspace";
import { ProgressRing } from "./ProgressRing";

export function HealthScore() {
  return (
    <section
      aria-labelledby="health-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <h2 id="health-heading" className="text-lg font-semibold text-ink">
        Business health score
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Demo score across seven business areas.</p>

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
        <ProgressRing value={healthScore} label="Business health score" caption="overall" />
        <ul className="w-full flex-1 space-y-3">
          {healthCategories.map((c) => (
            <li key={c.label}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-ink">{c.label}</span>
                <span className="text-muted-foreground">{c.score}%</span>
              </div>
              <div
                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted"
                role="img"
                aria-label={`${c.label}: ${c.score}%`}
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-700 motion-reduce:transition-none"
                  style={{ width: `${c.score}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
