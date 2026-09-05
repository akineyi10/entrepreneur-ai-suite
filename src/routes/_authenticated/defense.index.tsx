import { createFileRoute, Link } from "@tanstack/react-router";
import { createFileRoute as _unused } from "@tanstack/react-router";
import { DefenseShell } from "@/components/defense/DefenseShell";
import {
  EmptyState,
  ErrorState,
  LoadingRows,
  MetricCard,
  SectionCard,
  StatusPill,
} from "@/components/defense/primitives";
import { useDefenseSummary, str } from "@/lib/queries/defense";
import { computeReadiness, priorityActions } from "@/lib/defense/readiness";
import { DEFENSE_MODULES } from "@/lib/defense/config";

export const Route = createFileRoute("/_authenticated/defense/")({
  head: () => ({
    meta: [
      { title: "AI Defense — AI Business Hub" },
      {
        name: "description",
        content:
          "One view of AI risk, cybersecurity findings, compliance, evidence, government opportunities, proposals and intelligence.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DefenseHome,
});

const MODULE_COPY: Record<string, string> = {
  risk: "Registered AI systems and their assessed risks.",
  threats: "Defensive security findings and remediation.",
  compliance: "Framework controls, gaps and owners.",
  evidence: "Documents backing your controls and risks.",
  opportunities: "Government solicitations you are qualifying.",
  rfp: "Requirement matrices extracted from solicitations.",
  intel: "Advisories and policy changes you are tracking.",
  executive: "Readiness roll-up with its methodology.",
};

function DefenseHome() {
  const { summary, isLoading, error } = useDefenseSummary();
  const readiness = computeReadiness(summary);
  const actions = priorityActions(summary);
  const totalRecords =
    summary.risks.length +
    summary.findings.length +
    summary.controls.length +
    summary.evidence.length +
    summary.opportunities.length +
    summary.analyses.length +
    summary.intel.length +
    summary.systems.length;

  return (
    <DefenseShell
      title="AI Defense"
      description="Security, compliance, government contracting and intelligence in one place inside AI Business Hub."
    >
      {isLoading ? (
        <LoadingRows rows={6} />
      ) : error ? (
        <ErrorState message="We could not load your AI Defense summary. Refresh and try again." />
      ) : (
        <div className="space-y-6">
          <SectionCard
            title="Overall readiness"
            description={readiness.method}
            actions={
              <Link
                to="/defense/executive"
                className="text-sm font-medium text-primary underline-offset-2 hover:underline"
              >
                Executive view
              </Link>
            }
          >
            {readiness.overall === null ? (
              <p className="text-sm text-muted-foreground">
                No records yet, so no score can be calculated. Add your first AI system, control or
                finding and the score appears here with its basis.
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-5">
                <p className="text-4xl font-semibold text-ink">{readiness.overall}%</p>
                <p className="max-w-xl text-sm text-muted-foreground">
                  Averaged across {readiness.scored} of 7 scored components that currently hold
                  data, from {totalRecords} records in this workspace.
                </p>
              </div>
            )}
          </SectionCard>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {readiness.components.map((component) => (
              <MetricCard
                key={component.key}
                label={component.label}
                value={component.score === null ? "No data" : `${component.score}%`}
                hint={component.basis}
                to={component.to}
                tone={
                  component.state === "Good"
                    ? "good"
                    : component.state === "Attention"
                      ? "attention"
                      : component.state === "High Risk"
                        ? "high"
                        : component.state === "Critical"
                          ? "critical"
                          : "neutral"
                }
              />
            ))}
            <MetricCard
              label="AI systems registered"
              value={summary.systems.length}
              hint="Systems available to assess risks against."
              to="/defense/risk"
            />
          </div>

          <SectionCard
            title="Priority actions"
            description="Derived from your records only — nothing here is estimated."
          >
            {actions.length === 0 ? (
              <EmptyState
                title="Nothing needs attention"
                description="No overdue findings, critical risks, compliance gaps, expiring evidence or unreviewed analyses were found in your records."
              />
            ) : (
              <ul className="space-y-2">
                {actions.map((action) => (
                  <li key={action.label}>
                    <Link
                      to={action.to}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-4 py-3 transition-colors hover:border-primary/40"
                    >
                      <span>
                        <span className="block text-sm font-medium text-ink">{action.label}</span>
                        <span className="block text-xs text-muted-foreground">{action.detail}</span>
                      </span>
                      <StatusPill
                        value={action.tone === "critical" ? "Critical" : action.tone === "high" ? "High" : "Attention"}
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Modules" description="The eight capabilities inside AI Defense.">
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {DEFENSE_MODULES.map((module) => (
                <li key={module.slug}>
                  <Link
                    to={module.to}
                    className="block h-full rounded-xl border border-border px-4 py-3 transition-colors hover:border-primary/40"
                  >
                    <span className="block text-sm font-medium text-ink">{module.title}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                      {MODULE_COPY[module.slug]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard title="Latest intelligence" description="Most recent items you captured.">
            {summary.intel.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No intelligence captured yet. No live feed is connected.
              </p>
            ) : (
              <ul className="space-y-2">
                {summary.intel.slice(0, 5).map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-4 py-3"
                  >
                    <span className="text-sm text-ink">{str(item, "title")}</span>
                    <span className="flex gap-2">
                      <StatusPill value={str(item, "severity")} />
                      <StatusPill value={str(item, "status")} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>
      )}
    </DefenseShell>
  );
}

void _unused;
