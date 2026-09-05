import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DefenseShell } from "@/components/defense/DefenseShell";
import { RecordWorkbench } from "@/components/defense/RecordWorkbench";
import { AiBadge, DemoBadge, SectionCard, StatusPill } from "@/components/defense/primitives";
import { useDefenseMutations, useDefenseOrg, str } from "@/lib/queries/defense";
import { summariseIntel } from "@/lib/defense/ai";
import { INTEL_CATEGORIES, INTEL_STATUSES, SEVERITIES } from "@/lib/defense/config";

export const Route = createFileRoute("/_authenticated/defense/intel")({
  head: () => ({
    meta: [
      { title: "Mission & Threat Intelligence — AI Defense" },
      {
        name: "description",
        content:
          "Capture defensive threat and policy intelligence, assess relevance and record the defensive actions taken.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DefenseIntelPage,
});

function SummarisePanel() {
  const { canWrite } = useDefenseOrg();
  const { create } = useDefenseMutations("defense_intel", "intel");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  if (!canWrite) return null;

  const run = async () => {
    if (text.trim().length < 40) {
      toast.error("Paste a longer excerpt so it can be summarised.");
      return;
    }
    setBusy(true);
    const result = await summariseIntel(text);
    setBusy(false);
    if (!result.ok || !result.data) {
      toast.error(result.error ?? "The summary could not be produced.");
      return;
    }
    try {
      await create.mutateAsync({
        title: text.trim().split("\n")[0]?.slice(0, 120) || "Intelligence item",
        summary: result.data.summary,
        severity: SEVERITIES.includes(result.data.severity as (typeof SEVERITIES)[number])
          ? result.data.severity
          : "Medium",
        category: INTEL_CATEGORIES.includes(result.data.category as (typeof INTEL_CATEGORIES)[number])
          ? result.data.category
          : "Cyber threat",
        sector_context: result.data.sector_context,
        recommended_actions: (result.data.recommended_actions ?? []).join("\n"),
        status: "New",
        source: "Pasted excerpt (AI-summarised, unverified)",
      });
      setText("");
      toast.success("Draft intelligence item saved — review before acting on it");
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <SectionCard
      title="Summarise an advisory"
      description="Paste an advisory or bulletin. The draft it produces is machine-generated and stays marked New until a person assesses it."
      actions={<AiBadge />}
    >
      <div className="space-y-3">
        <Label htmlFor="intel-source">Source text</Label>
        <Textarea
          id="intel-source"
          rows={5}
          value={text}
          maxLength={11000}
          placeholder="Paste the advisory text here"
          onChange={(event) => setText(event.target.value)}
        />
        <Button className="rounded-xl" disabled={busy} onClick={() => void run()}>
          <Sparkles className="size-4" aria-hidden="true" />
          {busy ? "Summarising…" : "Create draft item"}
        </Button>
      </div>
    </SectionCard>
  );
}

function DefenseIntelPage() {
  return (
    <DefenseShell
      title="Mission & Threat Intelligence"
      description="Defensive and informational only: track advisories, policy changes and sector alerts, and the defensive actions you took."
    >
      <RecordWorkbench
        config={{
          table: "defense_intel",
          entityLabel: "intel",
          singular: "Intelligence item",
          plural: "Intelligence items",
          emptyTitle: "No intelligence captured",
          emptyDescription:
            "No live intelligence feed is connected. Add advisories or bulletins you are tracking, or summarise one from pasted text.",
          searchKeys: ["title", "summary", "source", "sector_context"],
          toolbarExtra: <SummarisePanel />,
          columns: [
            { name: "title", label: "Item" },
            { name: "category", label: "Category", secondary: true },
            { name: "severity", label: "Severity", pill: true },
            { name: "status", label: "Status", pill: true },
            { name: "published_on", label: "Published", secondary: true },
            { name: "source", label: "Source", secondary: true },
          ],
          filters: [
            { name: "severity", label: "Severity", options: SEVERITIES },
            { name: "status", label: "Status", options: INTEL_STATUSES },
            { name: "category", label: "Category", options: INTEL_CATEGORIES },
          ],
          fields: [
            { name: "title", label: "Title", kind: "text", required: true },
            { name: "source", label: "Source", kind: "text" },
            { name: "source_url", label: "Source link", kind: "text" },
            { name: "published_on", label: "Published on", kind: "date" },
            { name: "category", label: "Category", kind: "select", options: INTEL_CATEGORIES },
            { name: "severity", label: "Severity / relevance", kind: "select", options: SEVERITIES },
            { name: "status", label: "Status", kind: "select", options: INTEL_STATUSES },
            { name: "summary", label: "Summary", kind: "textarea" },
            { name: "sector_context", label: "Sector or organisation context", kind: "textarea" },
            {
              name: "recommended_actions",
              label: "Recommended defensive actions",
              kind: "textarea",
            },
            { name: "is_demo", label: "Demo record", kind: "checkbox" },
          ],
          renderDetailExtra: (record) => (
            <div className="flex flex-wrap gap-2">
              <StatusPill value={str(record, "severity")} />
              <StatusPill value={str(record, "status")} />
              {record["is_demo"] === true && <DemoBadge />}
              {str(record, "source").includes("AI-summarised") && <AiBadge />}
            </div>
          ),
        }}
      />
    </DefenseShell>
  );
}
