import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, CircleDashed, LinkIcon, PackageCheck } from "lucide-react";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { assetsQuery } from "@/lib/queries/assets";
import { productsQuery } from "@/lib/queries/commerce";
import { systemsQuery } from "@/lib/queries/systems";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/launch")({
  component: LaunchReadiness,
});

const TARGETS: { type: string; target: number }[] = [
  { type: "Framework", target: 10 },
  { type: "Worksheet", target: 20 },
  { type: "Prompt", target: 100 },
  { type: "Diagram", target: 10 },
];

function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
      <h2 className="font-display text-base font-semibold text-ink">{title}</h2>
      {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function LaunchReadiness() {
  const assets = useQuery(assetsQuery);
  const products = useQuery(productsQuery);
  const systems = useQuery(systemsQuery);

  const pool = assets.data ?? [];
  const catalogue = products.data ?? [];

  const published = pool.filter((a) => a.status === "Published");
  const drafts = pool.filter((a) => a.status === "Draft");
  const inReview = pool.filter((a) => a.status === "In Review");

  const ids = useMemo(() => new Set(pool.map((a) => a.id)), [pool]);
  const brokenLinks = useMemo(
    () =>
      pool.flatMap((a) =>
        a.related.filter((r) => !ids.has(r)).map((r) => ({ from: a.id, to: r })),
      ),
    [pool, ids],
  );

  const missingMetadata = useMemo(
    () =>
      pool
        .map((a) => {
          const gaps: string[] = [];
          if (a.tags.length === 0) gaps.push("tags");
          if (!a.aiPrompt) gaps.push("AI prompt");
          if (a.steps.length === 0) gaps.push("steps");
          if (a.related.length === 0) gaps.push("graph links");
          if (!a.summary) gaps.push("summary");
          return { id: a.id, title: a.title, gaps };
        })
        .filter((r) => r.gaps.length > 0),
    [pool],
  );

  if (assets.isLoading || products.isLoading) return <LoadingBlock label="Checking launch readiness" />;
  if (assets.error) return <ErrorState onRetry={() => void assets.refetch()} />;

  const checklist = [
    { label: "Frameworks authored (10)", done: published.filter((a) => a.type === "Framework").length >= 10 },
    { label: "Worksheets authored (20)", done: pool.filter((a) => a.type === "Worksheet").length >= 20 },
    { label: "Prompt library at 100 prompts", done: pool.filter((a) => a.type === "Prompt").length >= 100 },
    { label: "Diagrams authored (10)", done: pool.filter((a) => a.type === "Diagram").length >= 10 },
    { label: "Every product has included assets", done: catalogue.every((p) => p.assetIds.length > 0) },
    { label: "Free QuickStart Kit is live", done: catalogue.some((p) => p.slug === "quickstart-kit" && p.accessType === "Free") },
    { label: "Business systems published", done: (systems.data ?? []).length > 0 },
    { label: "No broken Knowledge Graph links", done: brokenLinks.length === 0 },
    { label: "No assets missing core metadata", done: missingMetadata.length === 0 },
    { label: "Nothing left in review", done: inReview.length === 0 },
  ];
  const ready = checklist.filter((c) => c.done).length;

  return (
    <div className="space-y-6">
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Published assets", value: published.length, tone: "text-success" },
          { label: "Draft assets", value: drafts.length, tone: "text-muted-foreground" },
          { label: "In review", value: inReview.length, tone: "text-sky" },
          { label: "Launch checklist", value: `${ready}/${checklist.length}`, tone: "text-primary" },
        ].map((c) => (
          <article key={c.label} className="rounded-2xl border border-border bg-background p-6 shadow-soft">
            <p className={cn("font-display text-3xl font-semibold", c.tone)}>{c.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{c.label}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Content targets" description="Live counts against the launch content plan.">
          <ul className="space-y-4">
            {TARGETS.map((t) => {
              const count = pool.filter((a) => a.type === t.type).length;
              const pct = Math.min(100, Math.round((count / t.target) * 100));
              return (
                <li key={t.type}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink">{t.type}s</span>
                    <span className="text-muted-foreground">
                      {count} / {t.target}
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${t.type} content progress`}
                    className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
                  >
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title="Product readiness" description="Each product needs assets, a version and a release note.">
          <ul className="space-y-3">
            {catalogue.map((p) => {
              const ok = p.assetIds.length > 0 && p.highlights.length > 0 && p.faqs.length > 0;
              return (
                <li key={p.slug} className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to="/store/$slug"
                      params={{ slug: p.slug }}
                      className="text-sm font-medium text-ink hover:text-primary hover:underline"
                    >
                      {p.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      v{p.version} · {p.assetIds.length} assets · {p.faqs.length} FAQs
                    </p>
                  </div>
                  {ok ? (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-success">
                      <PackageCheck className="size-3.5" aria-hidden="true" />
                      Ready
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-sky">
                      <CircleDashed className="size-3.5" aria-hidden="true" />
                      Needs content
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel
          title="Knowledge Graph link check"
          description="Related-asset references that do not resolve to a vault asset."
        >
          {brokenLinks.length === 0 ? (
            <p className="text-sm text-success">
              All {pool.reduce((n, a) => n + a.related.length, 0)} graph links resolve.
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {brokenLinks.slice(0, 12).map((b) => (
                <li key={`${b.from}-${b.to}`} className="flex items-center gap-2 text-muted-foreground">
                  <LinkIcon className="size-3.5 text-destructive" aria-hidden="true" />
                  <span className="font-mono text-xs">{b.from}</span> points at{" "}
                  <span className="font-mono text-xs text-destructive">{b.to}</span>
                </li>
              ))}
              {brokenLinks.length > 12 && (
                <li className="text-xs text-muted-foreground">
                  +{brokenLinks.length - 12} more broken links
                </li>
              )}
            </ul>
          )}
        </Panel>

        <Panel title="Missing metadata warnings" description="Assets that would ship with an incomplete detail page.">
          {missingMetadata.length === 0 ? (
            <p className="text-sm text-success">Every asset has complete metadata.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {missingMetadata.slice(0, 12).map((m) => (
                <li key={m.id} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-sky" aria-hidden="true" />
                  <span>
                    <Link
                      to="/vault/$assetId"
                      params={{ assetId: m.id }}
                      className="font-medium text-ink hover:text-primary hover:underline"
                    >
                      {m.id}
                    </Link>{" "}
                    <span className="text-muted-foreground">missing {m.gaps.join(", ")}</span>
                  </span>
                </li>
              ))}
              {missingMetadata.length > 12 && (
                <li className="text-xs text-muted-foreground">
                  +{missingMetadata.length - 12} more assets with gaps
                </li>
              )}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Release checklist" description="Everything that must be true before the public launch.">
        <ul className="grid gap-3 sm:grid-cols-2">
          {checklist.map((c) => (
            <li key={c.label} className="flex items-center gap-2 text-sm">
              {c.done ? (
                <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" />
              ) : (
                <CircleDashed className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              )}
              <span className={c.done ? "text-ink" : "text-muted-foreground"}>{c.label}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
