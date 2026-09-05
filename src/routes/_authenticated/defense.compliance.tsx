import { createFileRoute } from "@tanstack/react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DefenseShell } from "@/components/defense/DefenseShell";
import { RecordWorkbench } from "@/components/defense/RecordWorkbench";
import { MetricCard } from "@/components/defense/primitives";
import { useDefenseRecords, str } from "@/lib/queries/defense";
import {
  CONTROL_STATUSES,
  GAP_STATUSES,
  REMEDIATION_STATUSES,
} from "@/lib/defense/config";

export const Route = createFileRoute("/_authenticated/defense/compliance")({
  head: () => ({
    meta: [
      { title: "Government Compliance Management — AI Defense" },
      {
        name: "description",
        content:
          "Configure frameworks, track control status, record gaps and assign remediation owners.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DefenseCompliancePage,
});

const FRAMEWORK_STATUSES = ["Not started", "In progress", "Maintained", "Retired"] as const;

function DefenseCompliancePage() {
  const frameworks = useDefenseRecords("defense_frameworks", "id, name, version, status");
  const controls = useDefenseRecords("defense_controls", "id, control_status, gap_status");

  const frameworkChoices = (frameworks.data ?? []).map((framework) => ({
    value: framework.id,
    label: `${str(framework, "name")}${str(framework, "version") ? ` ${str(framework, "version")}` : ""}`,
  }));
  const frameworkLookup = Object.fromEntries(
    frameworkChoices.map((choice) => [choice.value, choice.label]),
  );

  const rows = controls.data ?? [];
  const implemented = rows.filter((row) =>
    ["Implemented", "Not applicable"].includes(str(row, "control_status")),
  ).length;
  const gaps = rows.filter((row) => str(row, "gap_status") === "Gap identified").length;

  return (
    <DefenseShell
      title="Government Compliance Management"
      description="Track framework controls, gaps and remediation. Status here is self-assessed and is not an attestation of compliance."
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <MetricCard label="Frameworks" value={(frameworks.data ?? []).length} />
        <MetricCard
          label="Controls implemented"
          value={`${implemented} / ${rows.length}`}
          hint="Counts controls marked Implemented or Not applicable."
        />
        <MetricCard label="Gaps identified" value={gaps} />
      </div>

      <Tabs defaultValue="controls" className="space-y-5">
        <TabsList>
          <TabsTrigger value="controls">Controls</TabsTrigger>
          <TabsTrigger value="frameworks">Frameworks</TabsTrigger>
        </TabsList>

        <TabsContent value="controls">
          {frameworkChoices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-10 text-center text-sm text-muted-foreground">
              Add a framework first — every control belongs to one.
            </div>
          ) : (
            <RecordWorkbench
              config={{
                table: "defense_controls",
                entityLabel: "control",
                singular: "Control",
                plural: "Controls",
                emptyTitle: "No controls added",
                emptyDescription:
                  "Add the controls or requirements you are tracking for this framework, with an owner and a status.",
                searchKeys: ["control_ref", "title", "requirement", "responsible_owner"],
                defaults: { framework_id: frameworkChoices[0]?.value ?? "" },
                columns: [
                  { name: "control_ref", label: "Reference" },
                  { name: "title", label: "Control" },
                  { name: "control_status", label: "Status", pill: true },
                  { name: "gap_status", label: "Gap", pill: true },
                  { name: "responsible_owner", label: "Owner", secondary: true },
                  {
                    name: "framework_id",
                    label: "Framework",
                    secondary: true,
                    lookup: frameworkLookup,
                  },
                ],
                filters: [
                  { name: "control_status", label: "Status", options: CONTROL_STATUSES },
                  { name: "gap_status", label: "Gap", options: GAP_STATUSES },
                  { name: "remediation_status", label: "Remediation", options: REMEDIATION_STATUSES },
                ],
                fields: [
                  {
                    name: "framework_id",
                    label: "Framework",
                    kind: "select",
                    choices: frameworkChoices,
                    required: true,
                  },
                  { name: "control_ref", label: "Control reference", kind: "text", required: true },
                  { name: "title", label: "Control title", kind: "text", required: true },
                  {
                    name: "control_status",
                    label: "Control status",
                    kind: "select",
                    options: CONTROL_STATUSES,
                    help: "Self-assessed implementation status, not a certification.",
                  },
                  { name: "responsible_owner", label: "Responsible owner", kind: "text" },
                  { name: "gap_status", label: "Gap status", kind: "select", options: GAP_STATUSES },
                  {
                    name: "remediation_status",
                    label: "Remediation status",
                    kind: "select",
                    options: REMEDIATION_STATUSES,
                  },
                  { name: "review_date", label: "Next review", kind: "date" },
                  { name: "requirement", label: "Requirement text", kind: "textarea" },
                  { name: "remediation_task", label: "Remediation task", kind: "textarea" },
                ],
              }}
            />
          )}
        </TabsContent>

        <TabsContent value="frameworks">
          <RecordWorkbench
            config={{
              table: "defense_frameworks",
              entityLabel: "framework",
              singular: "Framework",
              plural: "Frameworks",
              emptyTitle: "No frameworks configured",
              emptyDescription:
                "Add the frameworks you work to — for example a security standard or an agency requirement set — then attach their controls.",
              searchKeys: ["name", "description", "version"],
              columns: [
                { name: "name", label: "Framework" },
                { name: "version", label: "Version", secondary: true },
                { name: "status", label: "Status", pill: true },
              ],
              filters: [{ name: "status", label: "Status", options: FRAMEWORK_STATUSES }],
              fields: [
                { name: "name", label: "Framework name", kind: "text", required: true },
                { name: "version", label: "Version or revision", kind: "text" },
                { name: "status", label: "Status", kind: "select", options: FRAMEWORK_STATUSES },
                { name: "description", label: "Scope and notes", kind: "textarea" },
              ],
            }}
          />
        </TabsContent>
      </Tabs>
    </DefenseShell>
  );
}
