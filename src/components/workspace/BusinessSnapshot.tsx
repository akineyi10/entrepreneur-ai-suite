import { Building2 } from "lucide-react";
import { businessSnapshot } from "@/data/workspace";

export function BusinessSnapshot() {
  const rows = [
    { label: "Business name", value: businessSnapshot.businessName },
    { label: "Industry", value: businessSnapshot.industry },
    { label: "Business stage", value: businessSnapshot.stage },
    { label: "Primary goal", value: businessSnapshot.primaryGoal },
  ];

  return (
    <section
      aria-labelledby="snapshot-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Building2 className="size-4.5" aria-hidden="true" />
        </span>
        <h2 id="snapshot-heading" className="text-lg font-semibold text-ink">
          Business snapshot
        </h2>
      </div>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        {rows.map((r) => (
          <div key={r.label} className="rounded-xl border border-border p-4">
            <dt className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{r.label}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink">{r.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
