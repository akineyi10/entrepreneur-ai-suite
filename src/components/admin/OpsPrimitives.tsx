import type { ComponentType, ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";

export type MetricSource = "live" | "placeholder";

export function SourceTag({ source }: { source: MetricSource }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.62rem] font-medium uppercase tracking-wide",
        source === "live"
          ? "bg-primary/10 text-primary"
          : "bg-muted text-muted-foreground",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          source === "live" ? "bg-primary" : "bg-muted-foreground/60",
        )}
      />
      {source === "live" ? "Live data" : "Placeholder"}
    </span>
  );
}

export function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  source = "live",
  trend,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ComponentType<{ className?: string }>;
  source?: MetricSource;
  trend?: string;
}) {
  return (
    <article className="rounded-2xl border border-border bg-background p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        {Icon ? (
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-4.5" />
          </span>
        ) : null}
        <SourceTag source={source} />
      </div>
      <p className="mt-4 font-display text-3xl font-semibold text-ink">{value}</p>
      <p className="mt-1 text-sm font-medium text-ink/80">{label}</p>
      {hint ? <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{hint}</p> : null}
      {trend ? <p className="mt-2 text-xs font-medium text-primary">{trend}</p> : null}
    </article>
  );
}

export function Panel({
  title,
  description,
  source,
  actions,
  children,
  className,
}: {
  title: string;
  description?: string;
  source?: MetricSource;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const id = title.replace(/\s+/g, "-").toLowerCase();
  return (
    <section
      aria-labelledby={id}
      className={cn("rounded-2xl border border-border bg-background shadow-soft", className)}
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 id={id} className="font-display text-sm font-semibold text-ink">
            {title}
          </h2>
          {description ? (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          {source ? <SourceTag source={source} /> : null}
        </div>
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

const chartAxis = {
  stroke: "hsl(var(--muted-foreground))",
  fontSize: 11,
};

export function TrendChart({
  data,
  label,
}: {
  data: { day: string; value: number }[];
  label: string;
}) {
  return (
    <div className="h-56 w-full">
      <span className="sr-only">{label}</span>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="opsTrend" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis dataKey="day" tickLine={false} axisLine={false} {...chartAxis} minTickGap={20} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} {...chartAxis} width={40} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--color-border)",
              background: "var(--color-background)",
              fontSize: 12,
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--color-primary)"
            strokeWidth={2}
            fill="url(#opsTrend)"
            name={label}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryBars({
  data,
  label,
}: {
  data: { label: string; value: number }[];
  label: string;
}) {
  return (
    <div className="h-64 w-full">
      <span className="sr-only">{label}</span>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} {...chartAxis} interval={0} angle={-18} textAnchor="end" height={56} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} {...chartAxis} width={40} />
          <Tooltip
            cursor={{ fill: "var(--color-muted)" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--color-border)",
              background: "var(--color-background)",
              fontSize: 12,
            }}
          />
          <Bar dataKey="value" fill="var(--color-primary)" radius={[6, 6, 0, 0]} name={label} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const PIE_COLORS = ["#2563EB", "#60A5FA", "#1D4ED8", "#93C5FD", "#0F172A", "#94A3B8"];

export function DonutChart({
  data,
  label,
}: {
  data: { label: string; value: number }[];
  label: string;
}) {
  return (
    <div className="h-64 w-full">
      <span className="sr-only">{label}</span>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="label" innerRadius={54} outerRadius={88} paddingAngle={2}>
            {data.map((entry, i) => (
              <Cell key={entry.label} fill={PIE_COLORS[i % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--color-border)",
              background: "var(--color-background)",
              fontSize: 12,
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
        {data.map((entry, i) => (
          <li key={entry.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              aria-hidden="true"
              className="size-2 rounded-full"
              style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
            />
            {entry.label} · {entry.value}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RankedList({
  rows,
  emptyLabel = "No activity recorded yet.",
}: {
  rows: { key: string; title: string; meta?: string; value: ReactNode }[];
  emptyLabel?: string;
}) {
  if (rows.length === 0)
    return <p className="text-sm text-muted-foreground">{emptyLabel}</p>;
  return (
    <ol className="divide-y divide-border">
      {rows.map((row, i) => (
        <li key={row.key} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted text-[0.7rem] font-semibold text-muted-foreground">
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{row.title}</p>
              {row.meta ? <p className="truncate text-xs text-muted-foreground">{row.meta}</p> : null}
            </div>
          </div>
          <span className="shrink-0 text-sm font-semibold text-ink">{row.value}</span>
        </li>
      ))}
    </ol>
  );
}