import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { DefenseShell } from "@/components/defense/DefenseShell";
import { RecordWorkbench } from "@/components/defense/RecordWorkbench";
import { SectionCard, StatusPill } from "@/components/defense/primitives";
import {
  useDefenseMutations,
  useDefenseOrg,
  useDefenseRecords,
  str,
  type DefenseRecord,
} from "@/lib/queries/defense";
import { EVIDENCE_TYPES, VERIFICATION_STATUSES } from "@/lib/defense/config";

export const Route = createFileRoute("/_authenticated/defense/evidence")({
  head: () => ({
    meta: [
      { title: "Compliance Evidence Vault — AI Defense" },
      {
        name: "description",
        content:
          "Store evidence documents against controls and risks, with owners, versions, review dates and verification status.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DefenseEvidencePage,
});

const MAX_BYTES = 25 * 1024 * 1024;
const ALLOWED = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "text/plain",
  "text/csv",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

function UploadPanel() {
  const { orgId, canWrite } = useDefenseOrg();
  const { create } = useDefenseMutations("defense_evidence", "evidence");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  if (!canWrite) return null;

  const submit = async () => {
    if (!file || !orgId) return;
    if (file.size > MAX_BYTES) {
      toast.error("Files must be 25 MB or smaller.");
      return;
    }
    if (file.type && !ALLOWED.includes(file.type)) {
      toast.error("Upload a PDF, image, text, Word or Excel document.");
      return;
    }
    setBusy(true);
    const path = `${orgId}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "_")}`;
    const { error } = await supabase.storage.from("defense-evidence").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });
    if (error) {
      setBusy(false);
      toast.error("The document could not be uploaded. Try again.");
      return;
    }
    try {
      await create.mutateAsync({
        title: title.trim() || file.name,
        storage_path: path,
        file_name: file.name,
        file_size: file.size,
      });
      toast.success("Evidence stored");
      setTitle("");
      setFile(null);
    } catch (uploadError) {
      toast.error((uploadError as Error).message);
    }
    setBusy(false);
  };

  return (
    <SectionCard
      title="Add evidence document"
      description="Documents are stored privately and are only reachable by members of your organisation."
    >
      <form
        className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="evidence-title">Title</Label>
          <Input
            id="evidence-title"
            value={title}
            maxLength={200}
            placeholder="Access control policy 2026"
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="evidence-file">Document</Label>
          <Input
            id="evidence-file"
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.txt,.csv,.doc,.docx,.xlsx"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </div>
        <Button type="submit" className="rounded-xl" disabled={!file || busy}>
          <Upload className="size-4" aria-hidden="true" />
          {busy ? "Uploading…" : "Upload"}
        </Button>
      </form>
    </SectionCard>
  );
}

function DownloadButton({ record }: { record: DefenseRecord }) {
  const path = str(record, "storage_path");
  const [busy, setBusy] = useState(false);
  if (!path) return null;

  return (
    <Button
      variant="outline"
      className="rounded-xl"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const { data, error } = await supabase.storage
          .from("defense-evidence")
          .createSignedUrl(path, 60);
        setBusy(false);
        if (error || !data) {
          toast.error("That document could not be opened.");
          return;
        }
        window.open(data.signedUrl, "_blank", "noopener,noreferrer");
      }}
    >
      <Download className="size-4" aria-hidden="true" />
      {busy ? "Preparing…" : `Open ${str(record, "file_name") || "document"}`}
    </Button>
  );
}

function DefenseEvidencePage() {
  const controls = useDefenseRecords("defense_controls", "id, control_ref, title");
  const risks = useDefenseRecords("defense_risks", "id, title");

  const controlChoices = [
    { value: "", label: "Not linked" },
    ...(controls.data ?? []).map((control) => ({
      value: control.id,
      label: `${str(control, "control_ref")} ${str(control, "title")}`.trim(),
    })),
  ];
  const riskChoices = [
    { value: "", label: "Not linked" },
    ...(risks.data ?? []).map((risk) => ({ value: risk.id, label: str(risk, "title") })),
  ];
  const controlLookup = Object.fromEntries(
    controlChoices.slice(1).map((choice) => [choice.value, choice.label]),
  );

  return (
    <DefenseShell
      title="Compliance Evidence Vault"
      description="Keep the documents that back up your controls and risks, with owners, versions and expiry dates."
    >
      <RecordWorkbench
        config={{
          table: "defense_evidence",
          entityLabel: "evidence",
          singular: "Evidence record",
          plural: "Evidence records",
          emptyTitle: "No evidence stored",
          emptyDescription:
            "Upload a document or create an evidence record, then link it to the control or risk it supports.",
          searchKeys: ["title", "notes", "evidence_owner", "file_name"],
          toolbarExtra: <UploadPanel />,
          columns: [
            { name: "title", label: "Evidence" },
            { name: "evidence_type", label: "Type", secondary: true },
            { name: "verification_status", label: "Verification", pill: true },
            { name: "evidence_owner", label: "Owner", secondary: true },
            { name: "expires_on", label: "Expires", secondary: true },
            { name: "control_id", label: "Control", secondary: true, lookup: controlLookup },
          ],
          filters: [
            { name: "evidence_type", label: "Type", options: EVIDENCE_TYPES },
            { name: "verification_status", label: "Verification", options: VERIFICATION_STATUSES },
          ],
          fields: [
            { name: "title", label: "Title", kind: "text", required: true },
            { name: "evidence_type", label: "Evidence type", kind: "select", options: EVIDENCE_TYPES },
            { name: "control_id", label: "Linked control", kind: "select", choices: controlChoices },
            { name: "risk_id", label: "Linked risk", kind: "select", choices: riskChoices },
            { name: "evidence_owner", label: "Owner", kind: "text" },
            { name: "version", label: "Version", kind: "text" },
            {
              name: "verification_status",
              label: "Verification status",
              kind: "select",
              options: VERIFICATION_STATUSES,
              help: "Only mark as Verified once a person has checked the document.",
            },
            { name: "review_date", label: "Next review", kind: "date" },
            { name: "expires_on", label: "Expires on", kind: "date" },
            { name: "notes", label: "Notes", kind: "textarea" },
          ],
          transform: (values) => ({
            ...values,
            control_id: values["control_id"] ? values["control_id"] : null,
            risk_id: values["risk_id"] ? values["risk_id"] : null,
          }),
          renderDetailExtra: (record) => (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <StatusPill value={str(record, "verification_status")} />
                {str(record, "expires_on") &&
                  new Date(str(record, "expires_on")).getTime() < Date.now() && (
                    <StatusPill value="Expired" tone="critical" />
                  )}
              </div>
              <DownloadButton record={record} />
            </div>
          ),
        }}
      />
    </DefenseShell>
  );
}
