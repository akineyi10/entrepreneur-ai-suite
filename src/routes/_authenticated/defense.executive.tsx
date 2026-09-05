import { createFileRoute, Link } from "@tanstack/react-router";
import { DefenseShell } from "@/components/defense/DefenseShell";
import {
  EmptyState,
  ErrorState,
  LoadingRows,
  SectionCard,
  StatusPill,
} from "@/components/defense/primitives";
import { useDefenseSummary, str } from "@/lib/queries/defense";
import { computeReadiness, priorityActions } from "@/lib/defense/readiness";

export const Route = createFileRoute("/_authenticated/defense/executive")({
  head: () => ({
    meta: [
      { title: "Executive Security & Readiness — AI Defense" },
      {
        name: "description",
        content:
          "An executive roll-up of AI risk, security findings, compliance gaps, evidence, opportunities, proposals and intelligence.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DefenseExecutivePage,
});

function isOverdue(value: string) {
  return Boolean(value) && new Date(value).getTime() < Date.now();
}

function DefenseExecutivePage() {
  const { summary, isLoading, error } = useDefenseSummary();
  const readiness = computeReadiness(summary);
  const actions = priorityActions(summary);

  const openCritical = summary.risks.filter(
    (r) => ["Critical", "High"].includes(str(r, "severity")) && str(r, "assessment_status") !== "Closed",
  );
  const openFindings = summary.findings.filter(
    (f) => !["Resolved", "Risk accepted"].includes(str(f, "status")),
  );
  const gaps = summary.controls.filter((c) => str(c, "gap_status") === "Gap identified");
  const evidenceDue = summary.evidence.filter(
    (e) => isOverdue(str(e, "expires_on")) || isOverdue(str(e, "review_date")),
  );
  const opportunitiesDue = summary.opportunities.filter((o) => {
    const deadline = str(o, "response_deadline");
    if (!deadline) return false;
    const days = (new Date(deadline).getTime() - Date.now()) / 86_400_000;
    return days >= 0 && days <= 30;
  });
  const analysesDue = summary.analyses.filter(
    (a) => str(a, "review_status") === "Awaiting human review",
  );
  const intelDue = summary.intel.filter((i) => str(i, "status") === "New");

  const blocks = [
    { label: "Open high or critical AI risks", rows: openCritical, to: "/defense/risk", key: "title" },
    { label: "Open cybersecurity findings", rows: openFindings, to: "/defense/threats", key: "title" },
    { label: "Compliance gaps", rows: gaps, to: "/defense/compliance", key: "title" },
    { label: "Evidence needing review", rows: evidenceDue, to: "/defense/evidence", key: "title" },
    {
      label: "Opportunities closing within 30 days",
      rows: opportunitiesDue,
      to: "/defense/opportunities",
      key: "title",
    },
    { label: "Analyses awaiting review", rows: analysesDue, to: "/defense/rfp", key: "title" },
    { label: "Untriaged intelligence", rows: intelDue, to: "/defense/intel", key: "title" },
  ] as const;

  return (
    <DefenseShell
      title="Executive Security & Readiness"
      description="A single briefing across the eight AI Defense components. Every number states the records it came from."
    >
      {isLoading ? (
        <LoadingRows rows={6} />
      ) : error ? (
        <ErrorState message="We could not load the readiness roll-up. Refresh and try again." />
      ) : (
        <div className="space-y-6">
          <SectionCard title="Readiness score" description={readiness.method}>
            {readiness.overall === null ? (
              <EmptyState
                title="Not enough data to score"
                description="Readiness is calculated from your own records. Add AI systems, controls, findings or evidence and the score appears here with its basis."
              />
            ) : (
              <>
                <p className="text-4xl font-semibold text-ink">{readiness.overall}%</p>
                <ul className="mt-5 space-y-3">
                  {readiness.components.map((component) => (
                    <li key={component.key} className="rounded-xl border border-border px-4 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <Link
                          to={component.to}
                          className="text-sm font-medium text-ink underline-offset-2 hover:underline"
                        >
                          {component.label}
                        </Link>
                        <span className="flex items-center gap-3">
                          <StatusPill value={component.state} />
                          <span className="text-sm font-semibold text-ink">
                            {component.score === null ? "—" : `${component.score}%`}
                          </span>
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {component.basis}
                      </p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </SectionCard>

          <SectionCard
            title="Priority actions"
            description="Ordered by severity of the underlying records."
          >
            {actions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nothing in your records currently requires action.
              </p>
            ) : (
              <ol className="space-y-2">
                {actions.map((action, index) => (
                  <li
                    key={action.label}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-4 py-3"
                  >
                    <span>
                      <span className="text-sm font-medium text-ink">
                        {index + 1}. {action.label}
                      </span>
                      <span className="block text-xs text-muted-foreground">{action.detail}</span>
                    </span>
                    <Link
                      to={action.to}
                      className="text-sm font-medium text-primary underline-offset-2 hover:underline"
                    >
                      Open
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </SectionCard>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {blocks.map((block) => (
              <div key={block.label} className="rounded-2xl border border-border bg-background p-5">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {block.label}
                </p>
                <p className="mt-2 text-2xl font-semibold text-ink">{block.rows.length}</p>
                <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                  {block.rows.slice(0, 3).map((row) => (
                    <li key={row.id} className="truncate">
                      {str(row, block.key)}
                    </li>
                  ))}
                </ul>
                <Link
                  to={block.to}
                  className="mt-3 inline-block text-sm font-medium text-primary underline-offset-2 hover:underline"
                >
                  View all
                </Link>
              </div>
            ))}
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            Trend indicators are shown only once enough dated history exists in this workspace; with
            a single period of data no trend is displayed rather than an estimated one.
          </p>
        </div>
      )}
    </DefenseShell>
  );
}
