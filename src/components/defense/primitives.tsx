import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { toneFor, type Tone } from "@/lib/defense/config";

const TONE_CLASS: Record<Tone, string> = {
  good: "bg-success/12 text-success",
  attention: "bg-sky/15 text-sky",
  high: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  critical: "bg-destructive/12 text-destructive",
  neutral: "bg-muted text-muted-foreground",
};

export function StatusPill({
  value,
  className,
  tone,
}: {
  value: string;
  className?: string;
  tone?: Tone;
}) {
  if (!value) return <span className="text-xs text-muted-foreground">—</span>;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-[0.7rem] font-medium",
        TONE_CLASS[tone ?? toneFor(value)],
        className,
      )}
    >
      {value}
    </span>
  );
}

export function AiBadge({ label = "AI-generated — needs human review" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-primary/40 bg-primary/5 px-2 py-0.5 text-[0.7rem] font-medium text-primary">
      {label}
    </span>
  );
}

export function DemoBadge({ label = "Demo data" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-border bg-muted px-2 py-0.5 text-[0.7rem] font-medium text-muted-foreground">
      {label}
    </span>
  );
}

export function MetricCard({
  label,
  value,
  hint,
  to,
  tone,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  to?: string;
  tone?: Tone;
}) {
  const body = (
    <div className="h-full rounded-2xl border border-border bg-background p-5 transition-colors hover:border-primary/40">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-ink">{value}</p>
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{hint}</p>}
      {tone && (
        <div className="mt-3">
          <StatusPill value={toneLabel(tone)} tone={tone} />
        </div>
      )}
    </div>
  );
  if (!to) return body;
  return (
    <Link to={to} className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-primary">
      {body}
    </Link>
  );
}

function toneLabel(tone: Tone) {
  if (tone === "good") return "Good";
  if (tone === "attention") return "Attention";
  if (tone === "high") return "High Risk";
  if (tone === "critical") return "Critical";
  return "No data";
}

export function SectionCard({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-background">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
        </div>
        {actions}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-destructive/30 bg-destructive/5 px-5 py-4 text-sm text-destructive"
    >
      {message}
    </div>
  );
}

export function LoadingRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-busy="true" aria-live="polite">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-12 animate-pulse rounded-xl bg-muted" />
      ))}
      <span className="sr-only">Loading records</span>
    </div>
  );
}

export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-border py-3 last:border-0 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm leading-relaxed text-ink">{children || "—"}</dd>
    </div>
  );
}
