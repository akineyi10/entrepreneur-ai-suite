import { createFileRoute } from "@tanstack/react-router";
import { DefenseShell } from "@/components/defense/DefenseShell";
import { RecordWorkbench } from "@/components/defense/RecordWorkbench";
import { SectionCard, StatusPill } from "@/components/defense/primitives";
import { useDefenseRecords, str } from "@/lib/queries/defense";
import { DETECTION_SOURCES, FINDING_STATUSES, SEVERITIES } from "@/lib/defense/config";

export const Route = createFileRoute("/_authenticated/defense/threats")({
  head: () => ({
    meta: [
      { title: "Cybersecurity Threat Monitoring — AI Defense" },
      {
        name: "description",
        content:
          "Track defensive security findings, severity, owners, due dates and remediation progress.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DefenseThreatsPage,
});

function SeverityTrend() {
  const findings = useDefenseRecords("defense_findings", "id, severity, status");
  const rows = findings.data ?? [];
  if (rows.length === 0) return null;

  const open = rows.filter((r) => !["Resolved", "Risk accepted"].includes(str(r, "status")));
  const counts = SEVERITIES.map((severity) => ({
    severity,
    total: open.filter((r) => str(r, "severity") === severity).length,
  }));
  const max = Math.max(1, ...counts.map((c) => c.total));

  return (
    <SectionCard
      title="Open findings by severity"
      description={`Based on ${open.length} finding${open.length === 1 ? "" : "s"} that are not resolved or risk-accepted.`}
    >
      <ul className="space-y-3">
        {counts.map((count) => (
          <li key={count.severity} className="flex items-center gap-3">
            <span className="w-20 shrink-0">
              <StatusPill value={count.severity} />
            </span>
            <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${(count.total / max) * 100}%` }}
              />
            </span>
            <span className="w-8 text-right text-sm font-medium text-ink">{count.total}</span>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function DefenseThreatsPage() {
  return (
    <DefenseShell
      title="Cybersecurity Threat Monitoring"
      description="Defensive monitoring only: record findings, assign remediation owners and track them to closure."
    >
      <RecordWorkbench
        config={{
          table: "defense_findings",
          entityLabel: "finding",
          singular: "Finding",
          plural: "Findings",
          emptyTitle: "No findings recorded",
          emptyDescription:
            "Log security findings from scans, audits, vendor advisories or incident reports to track them through remediation.",
          searchKeys: ["title", "description", "affected_system", "assigned_to"],
          toolbarExtra: <SeverityTrend />,
          columns: [
            { name: "title", label: "Finding" },
            { name: "affected_system", label: "Affected system", secondary: true },
            { name: "severity", label: "Severity", pill: true },
            { name: "status", label: "Status", pill: true },
            { name: "assigned_to", label: "Owner", secondary: true },
            { name: "due_date", label: "Due", secondary: true },
          ],
          filters: [
            { name: "severity", label: "Severity", options: SEVERITIES },
            { name: "status", label: "Status", options: FINDING_STATUSES },
            { name: "detection_source", label: "Source", options: DETECTION_SOURCES },
          ],
          fields: [
            { name: "title", label: "Finding title", kind: "text", required: true },
            { name: "affected_system", label: "Affected system or asset", kind: "text" },
            { name: "severity", label: "Severity", kind: "select", options: SEVERITIES },
            { name: "status", label: "Status", kind: "select", options: FINDING_STATUSES },
            {
              name: "detection_source",
              label: "Detection source",
              kind: "select",
              options: DETECTION_SOURCES,
            },
            { name: "assigned_to", label: "Assigned to", kind: "text" },
            { name: "detected_on", label: "Detected on", kind: "date" },
            { name: "due_date", label: "Remediation due", kind: "date" },
            { name: "description", label: "Description", kind: "textarea" },
            { name: "remediation_notes", label: "Remediation notes", kind: "textarea" },
          ],
        }}
      />
    </DefenseShell>
  );
}
