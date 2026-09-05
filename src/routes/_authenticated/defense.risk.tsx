import { createFileRoute } from "@tanstack/react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DefenseShell } from "@/components/defense/DefenseShell";
import { RecordWorkbench } from "@/components/defense/RecordWorkbench";
import { AiBadge, StatusPill } from "@/components/defense/primitives";
import { useDefenseRecords, str, type DefenseRecord } from "@/lib/queries/defense";
import {
  ASSESSMENT_STATUSES,
  ENVIRONMENTS,
  IMPACTS,
  LIKELIHOODS,
  RISK_CATEGORIES,
  SENSITIVITIES,
  SEVERITIES,
} from "@/lib/defense/config";

export const Route = createFileRoute("/_authenticated/defense/risk")({
  head: () => ({
    meta: [
      { title: "AI Security & Risk Management — AI Defense" },
      {
        name: "description",
        content:
          "Register AI systems, record risk assessments, assign owners and track mitigation plans.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DefenseRiskPage,
});

function DefenseRiskPage() {
  const systems = useDefenseRecords("defense_ai_systems", "id, name");
  const systemChoices = [
    { value: "", label: "Not linked" },
    ...(systems.data ?? []).map((system) => ({
      value: system.id,
      label: str(system, "name"),
    })),
  ];
  const systemLookup = Object.fromEntries(
    (systems.data ?? []).map((system) => [system.id, str(system, "name")]),
  );

  return (
    <DefenseShell
      title="AI Security & Risk Management"
      description="Register the AI systems you operate, assess their risks, and track mitigation to a review date."
    >
      <Tabs defaultValue="risks" className="space-y-5">
        <TabsList>
          <TabsTrigger value="risks">Risk register</TabsTrigger>
          <TabsTrigger value="systems">AI systems</TabsTrigger>
        </TabsList>

        <TabsContent value="risks">
          <RecordWorkbench
            config={{
              table: "defense_risks",
              entityLabel: "risk",
              singular: "Risk",
              plural: "Risks",
              emptyTitle: "No risks registered",
              emptyDescription:
                "Add the first risk assessment for one of your AI systems. Every entry records an owner, a severity and a review date.",
              searchKeys: ["title", "description", "risk_owner", "mitigation_plan"],
              columns: [
                { name: "title", label: "Risk" },
                { name: "category", label: "Category", secondary: true },
                { name: "severity", label: "Severity", pill: true },
                { name: "assessment_status", label: "Status", pill: true },
                { name: "risk_owner", label: "Owner", secondary: true },
                { name: "review_date", label: "Review date", secondary: true },
                { name: "ai_system_id", label: "AI system", secondary: true, lookup: systemLookup },
              ],
              filters: [
                { name: "severity", label: "Severity", options: SEVERITIES },
                { name: "assessment_status", label: "Status", options: ASSESSMENT_STATUSES },
                { name: "category", label: "Category", options: RISK_CATEGORIES },
              ],
              fields: [
                { name: "title", label: "Risk title", kind: "text", required: true },
                { name: "ai_system_id", label: "AI system", kind: "select", choices: systemChoices },
                { name: "category", label: "Category", kind: "select", options: RISK_CATEGORIES },
                { name: "severity", label: "Severity", kind: "select", options: SEVERITIES },
                { name: "likelihood", label: "Likelihood", kind: "select", options: LIKELIHOODS },
                { name: "impact", label: "Impact", kind: "select", options: IMPACTS },
                { name: "risk_owner", label: "Risk owner", kind: "text" },
                {
                  name: "assessment_status",
                  label: "Assessment status",
                  kind: "select",
                  options: ASSESSMENT_STATUSES,
                },
                { name: "review_date", label: "Next review", kind: "date" },
                { name: "description", label: "Description", kind: "textarea" },
                { name: "mitigation_plan", label: "Mitigation plan", kind: "textarea" },
                {
                  name: "verified",
                  label: "Verified by a person",
                  kind: "checkbox",
                  help: "Leave unticked while the entry is still a draft or AI-assisted suggestion.",
                },
              ],
              transform: (values) => ({
                ...values,
                ai_system_id: values["ai_system_id"] ? values["ai_system_id"] : null,
              }),
              renderDetailExtra: (record: DefenseRecord) => (
                <div className="flex flex-wrap gap-2">
                  <StatusPill value={str(record, "severity")} />
                  <StatusPill value={str(record, "assessment_status")} />
                  {record["verified"] === true ? (
                    <StatusPill value="Verified by a person" tone="good" />
                  ) : str(record, "source") === "ai" ? (
                    <AiBadge />
                  ) : (
                    <StatusPill value="Unverified" />
                  )}
                </div>
              ),
            }}
          />
        </TabsContent>

        <TabsContent value="systems">
          <RecordWorkbench
            config={{
              table: "defense_ai_systems",
              entityLabel: "ai system",
              singular: "AI system",
              plural: "AI systems",
              emptyTitle: "No AI systems registered",
              emptyDescription:
                "Register the models, assistants and vendor AI tools your organisation uses so risks can be assessed against them.",
              searchKeys: ["name", "description", "vendor", "system_owner"],
              columns: [
                { name: "name", label: "System" },
                { name: "vendor", label: "Vendor", secondary: true },
                { name: "environment", label: "Environment", pill: true },
                { name: "data_sensitivity", label: "Data sensitivity", secondary: true },
                { name: "system_owner", label: "Owner", secondary: true },
              ],
              filters: [
                { name: "environment", label: "Environment", options: ENVIRONMENTS },
                { name: "data_sensitivity", label: "Sensitivity", options: SENSITIVITIES },
              ],
              fields: [
                { name: "name", label: "System name", kind: "text", required: true },
                { name: "vendor", label: "Vendor or provider", kind: "text" },
                { name: "system_owner", label: "System owner", kind: "text" },
                { name: "environment", label: "Environment", kind: "select", options: ENVIRONMENTS },
                {
                  name: "data_sensitivity",
                  label: "Data sensitivity",
                  kind: "select",
                  options: SENSITIVITIES,
                },
                { name: "description", label: "What it does", kind: "textarea" },
              ],
            }}
          />
        </TabsContent>
      </Tabs>
    </DefenseShell>
  );
}
