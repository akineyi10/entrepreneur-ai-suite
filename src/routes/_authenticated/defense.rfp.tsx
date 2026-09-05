import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DefenseShell } from "@/components/defense/DefenseShell";
import {
  AiBadge,
  EmptyState,
  ErrorState,
  LoadingRows,
  SectionCard,
  StatusPill,
} from "@/components/defense/primitives";
import {
  useDefenseMutations,
  useDefenseOrg,
  useDefenseRecords,
  str,
  type DefenseRecord,
} from "@/lib/queries/defense";
import { analyseRfp, DEFENSE_MODEL, type RfpAnalysis } from "@/lib/defense/ai";

export const Route = createFileRoute("/_authenticated/defense/rfp")({
  head: () => ({
    meta: [
      { title: "AI Proposal & RFP Analysis — AI Defense" },
      {
        name: "description",
        content:
          "Turn a solicitation into a requirement matrix, evaluation factors, dates and a proposal outline, with human review built in.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DefenseRfpPage,
});

function NewAnalysis({ onDone }: { onDone: (record: DefenseRecord) => void }) {
  const { canWrite } = useDefenseOrg();
  const { create } = useDefenseMutations("defense_rfp_analyses", "rfp analysis");
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [number, setNumber] = useState("");
  const [sourceName, setSourceName] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  if (!canWrite) return null;

  const run = async () => {
    if (text.trim().length < 200) {
      toast.error("Paste more of the solicitation so the requirements can be extracted.");
      return;
    }
    setBusy(true);
    const result = await analyseRfp(text);
    if (!result.ok || !result.data) {
      setBusy(false);
      toast.error(result.error ?? "The analysis could not be produced.");
      return;
    }
    try {
      const record = await create.mutateAsync({
        title: title.trim() || "Untitled solicitation",
        solicitation_number: number.trim(),
        source_name: sourceName.trim(),
        source_text: text.slice(0, 60_000),
        status: "Analysed",
        ai_model: DEFENSE_MODEL,
        analysis: result.data,
        review_status: "Awaiting human review",
      });
      setOpen(false);
      setTitle("");
      setNumber("");
      setSourceName("");
      setText("");
      onDone(record);
      toast.success("Analysis saved — review it before using it in a proposal");
    } catch (error) {
      toast.error((error as Error).message);
    }
    setBusy(false);
  };

  return (
    <>
      <Button className="rounded-xl" onClick={() => setOpen(true)}>
        <Sparkles className="size-4" aria-hidden="true" />
        Analyse a solicitation
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Analyse a solicitation</DialogTitle>
            <DialogDescription>
              The analysis extracts what the document says. It never asserts your past performance,
              certifications or personnel, and every result needs human review.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void run();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="rfp-title">Title</Label>
                <Input
                  id="rfp-title"
                  value={title}
                  maxLength={200}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rfp-number">Solicitation number</Label>
                <Input
                  id="rfp-number"
                  value={number}
                  maxLength={80}
                  onChange={(event) => setNumber(event.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rfp-source">Source document name</Label>
              <Input
                id="rfp-source"
                value={sourceName}
                maxLength={200}
                onChange={(event) => setSourceName(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rfp-upload">Upload a text file (optional)</Label>
              <Input
                id="rfp-upload"
                type="file"
                accept=".txt,.md,.csv"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  if (file.size > 2 * 1024 * 1024) {
                    toast.error("Text files must be 2 MB or smaller.");
                    return;
                  }
                  setText(await file.text());
                  if (!sourceName) setSourceName(file.name);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rfp-text">Solicitation text</Label>
              <Textarea
                id="rfp-text"
                rows={8}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Paste the sections you want analysed (Section C, L, M and the schedule work best)."
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" className="rounded-xl" disabled={busy}>
                {busy ? "Analysing…" : "Run analysis"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function List({ items }: { items: string[] | undefined }) {
  if (!items?.length) return <p className="text-sm text-muted-foreground">Not stated in source.</p>;
  return (
    <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

function AnalysisView({ record }: { record: DefenseRecord }) {
  const { update, canWrite } = useDefenseMutations("defense_rfp_analyses", "rfp analysis");
  const analysis = (record["analysis"] ?? {}) as Partial<RfpAnalysis>;

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ record: str(record, "title"), analysis }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${str(record, "title").replace(/[^\w-]+/g, "-").toLowerCase() || "rfp"}-analysis.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const setReview = (value: string) =>
    void update
      .mutateAsync({ id: record.id, values: { review_status: value, reviewed_at: new Date().toISOString() } })
      .then(() => toast.success("Review status updated"))
      .catch((error: Error) => toast.error(error.message));

  return (
    <div className="space-y-5">
      <SectionCard
        title={str(record, "title")}
        description={`${str(record, "solicitation_number") || "No solicitation number"} · ${str(record, "source_name") || "Pasted text"}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <AiBadge label={`AI-generated with ${str(record, "ai_model")}`} />
            <StatusPill value={str(record, "review_status")} />
          </div>
        }
      >
        <p className="text-sm leading-relaxed text-ink">
          {analysis.summary || "No summary was produced."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" className="rounded-xl" onClick={exportJson}>
            <Download className="size-4" aria-hidden="true" />
            Export analysis
          </Button>
          {canWrite && (
            <>
              <Button className="rounded-xl" onClick={() => setReview("Reviewed — accepted")}>
                Mark reviewed
              </Button>
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => setReview("Reviewed — needs work")}
              >
                Needs work
              </Button>
            </>
          )}
        </div>
      </SectionCard>

      <SectionCard
        title="Requirement and compliance matrix"
        description="Each row keeps the section reference exactly as it appears in the source document."
      >
        {analysis.requirements?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-3xl text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="py-2 pr-4 font-medium">Reference</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Requirement</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Section</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Type</th>
                  <th scope="col" className="py-2 font-medium">Risk</th>
                </tr>
              </thead>
              <tbody>
                {analysis.requirements.map((requirement, index) => (
                  <tr key={index} className="border-b border-border last:border-0 align-top">
                    <td className="py-2 pr-4 font-medium text-ink">{requirement.reference}</td>
                    <td className="py-2 pr-4 text-ink">{requirement.requirement}</td>
                    <td className="py-2 pr-4 text-muted-foreground">{requirement.section}</td>
                    <td className="py-2 pr-4 text-muted-foreground">{requirement.type}</td>
                    <td className="py-2"><StatusPill value={requirement.risk} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No requirements were extracted.</p>
        )}
      </SectionCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title="Deliverables"><List items={analysis.deliverables} /></SectionCard>
        <SectionCard title="Evaluation factors"><List items={analysis.evaluation_factors} /></SectionCard>
        <SectionCard title="Submission instructions">
          <List items={analysis.submission_instructions} />
        </SectionCard>
        <SectionCard title="Important dates">
          {analysis.important_dates?.length ? (
            <ul className="space-y-1.5 text-sm text-ink">
              {analysis.important_dates.map((date, index) => (
                <li key={index} className="flex justify-between gap-4">
                  <span>{date.label}</span>
                  <span className="text-muted-foreground">{date.date}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Not stated in source.</p>
          )}
        </SectionCard>
        <SectionCard title="Questions to ask"><List items={analysis.questions} /></SectionCard>
        <SectionCard title="Risks and gaps"><List items={analysis.gaps} /></SectionCard>
        <SectionCard title="Technical approach notes">
          <List items={analysis.technical_approach_notes} />
        </SectionCard>
        <SectionCard title="Management approach notes">
          <List items={analysis.management_approach_notes} />
        </SectionCard>
      </div>

      <SectionCard title="Proposal outline">
        {analysis.proposal_outline?.length ? (
          <ol className="space-y-2 text-sm text-ink">
            {analysis.proposal_outline.map((section, index) => (
              <li key={index}>
                <span className="font-medium">{section.section}</span>
                <span className="text-muted-foreground"> — {section.purpose}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-muted-foreground">No outline was produced.</p>
        )}
      </SectionCard>
    </div>
  );
}

function DefenseRfpPage() {
  const analyses = useDefenseRecords("defense_rfp_analyses");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const rows = analyses.data ?? [];
  const selected = rows.find((row) => row.id === selectedId) ?? rows[0] ?? null;

  return (
    <DefenseShell
      title="AI Proposal & RFP Analysis"
      description="Extract requirements, dates and evaluation factors from a solicitation, then review them before they shape a proposal."
      actions={<NewAnalysis onDone={(record) => setSelectedId(record.id)} />}
    >
      {analyses.isLoading ? (
        <LoadingRows />
      ) : analyses.error ? (
        <ErrorState message="We could not load your analyses. Refresh and try again." />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No analyses yet"
          description="Paste or upload a solicitation to produce a requirement matrix, evaluation factors, key dates and a proposal outline."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
          <nav aria-label="Saved analyses">
            <ul className="space-y-1">
              {rows.map((row) => (
                <li key={row.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(row.id)}
                    aria-current={selected?.id === row.id ? "true" : undefined}
                    className={`w-full rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                      selected?.id === row.id
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-ink"
                    }`}
                  >
                    <span className="block truncate font-medium">{str(row, "title")}</span>
                    <span className="block truncate text-xs">{str(row, "review_status")}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          {selected && <AnalysisView record={selected} />}
        </div>
      )}
    </DefenseShell>
  );
}
