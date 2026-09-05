import { createFileRoute } from "@tanstack/react-router";
import { DefenseShell } from "@/components/defense/DefenseShell";
import { RecordWorkbench } from "@/components/defense/RecordWorkbench";
import { DemoBadge, StatusPill } from "@/components/defense/primitives";
import { str } from "@/lib/queries/defense";
import { FIT_ASSESSMENTS, OPPORTUNITY_STATUSES } from "@/lib/defense/config";

export const Route = createFileRoute("/_authenticated/defense/opportunities")({
  head: () => ({
    meta: [
      { title: "Government Contract Intelligence — AI Defense" },
      {
        name: "description",
        content:
          "Capture government opportunities, deadlines, set-asides and fit assessments in one qualification workspace.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DefenseOpportunitiesPage,
});

function DefenseOpportunitiesPage() {
  return (
    <DefenseShell
      title="Government Contract Intelligence"
      description="Track solicitations you are qualifying. Records are entered by your team; no live procurement feed is connected."
    >
      <div className="mb-5 rounded-2xl border border-border bg-muted/40 px-5 py-4 text-sm text-muted-foreground">
        No external procurement data source is connected. Everything here is entered by your team or
        marked as demo data — nothing is retrieved from SAM.gov or any other feed.
      </div>

      <RecordWorkbench
        config={{
          table: "defense_opportunities",
          entityLabel: "opportunity",
          singular: "Opportunity",
          plural: "Opportunities",
          emptyTitle: "No opportunities captured",
          emptyDescription:
            "Add a solicitation you are considering, with its agency, deadline and requirements, then record your fit assessment.",
          searchKeys: ["title", "agency", "solicitation_number", "naics", "requirements_summary"],
          columns: [
            { name: "title", label: "Opportunity" },
            { name: "agency", label: "Agency", secondary: true },
            { name: "solicitation_number", label: "Solicitation", secondary: true },
            { name: "response_deadline", label: "Deadline" },
            { name: "status", label: "Status", pill: true },
            { name: "fit_assessment", label: "Fit", pill: true },
          ],
          filters: [
            { name: "status", label: "Status", options: OPPORTUNITY_STATUSES },
            { name: "fit_assessment", label: "Fit", options: FIT_ASSESSMENTS },
          ],
          fields: [
            { name: "title", label: "Opportunity title", kind: "text", required: true },
            { name: "agency", label: "Agency", kind: "text" },
            { name: "solicitation_number", label: "Solicitation number", kind: "text" },
            { name: "naics", label: "NAICS code", kind: "text" },
            { name: "set_aside", label: "Set-aside", kind: "text" },
            { name: "response_deadline", label: "Response deadline", kind: "date" },
            { name: "contract_type", label: "Contract type", kind: "text" },
            { name: "contract_value_label", label: "Estimated value", kind: "text" },
            { name: "status", label: "Status", kind: "select", options: OPPORTUNITY_STATUSES },
            { name: "fit_assessment", label: "Fit assessment", kind: "select", options: FIT_ASSESSMENTS },
            { name: "source_url", label: "Source link", kind: "text" },
            { name: "requirements_summary", label: "Requirements summary", kind: "textarea" },
            { name: "fit_rationale", label: "Fit rationale", kind: "textarea" },
            { name: "notes", label: "Notes", kind: "textarea" },
            { name: "tracked", label: "Track this opportunity", kind: "checkbox" },
            { name: "is_demo", label: "Demo record (not a real solicitation)", kind: "checkbox" },
          ],
          renderDetailExtra: (record) => (
            <div className="flex flex-wrap gap-2">
              <StatusPill value={str(record, "status")} />
              <StatusPill value={str(record, "fit_assessment")} />
              {record["is_demo"] === true && <DemoBadge />}
            </div>
          ),
        }}
      />
    </DefenseShell>
  );
}
