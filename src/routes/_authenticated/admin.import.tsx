import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, FileJson, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/vault/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import {
  IMPORT_ENTITIES,
  LIVE_IMPORT_ENTITIES,
  sampleImportPayload,
  sampleCsvPayload,
  validateImport,
  type ImportEntity,
} from "@/lib/content/import-schema";
import { cn } from "@/lib/utils";
import { assetsQuery } from "@/lib/queries/assets";

export const Route = createFileRoute("/_authenticated/admin/import")({
  component: AdminImport,
});

function AdminImport() {
  const queryClient = useQueryClient();
  const [entity, setEntity] = useState<ImportEntity>("Frameworks");
  const [raw, setRaw] = useState("");
  const existing = useQuery(assetsQuery);
  const knownIds = useMemo(() => (existing.data ?? []).map((a) => a.id), [existing.data]);

  const report = useMemo(() => validateImport(raw, entity, knownIds), [raw, entity, knownIds]);
  const canWrite = LIVE_IMPORT_ENTITIES.includes(entity);
  const importable = report.rows.map((r) => r.row).filter((r): r is NonNullable<typeof r> => Boolean(r));

  const runImport = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("assets").upsert(importable, { onConflict: "id" });
      if (error) throw error;
      return importable.length;
    },
    onSuccess: (count) => {
      void queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success(`${count} record${count === 1 ? "" : "s"} imported`, {
        description: "The Master Asset Vault has been updated.",
      });
      setRaw("");
    },
    onError: (e) =>
      toast.error("Import failed", {
        description: (e as Error).message,
      }),
  });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">Content import manager</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Paste a JSON array or a CSV sheet export, review the validation report, then commit
              the batch.
              Every record moves through the Draft → Review → Published → Archived workflow.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => setRaw(sampleImportPayload(entity))}
            >
              <FileJson className="size-4" aria-hidden="true" />
              Sample JSON
            </Button>
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => setRaw(sampleCsvPayload(entity))}
            >
              Sample CSV
            </Button>
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Entity type
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {IMPORT_ENTITIES.map((e) => (
              <button
                key={e}
                type="button"
                aria-pressed={entity === e}
                onClick={() => setEntity(e)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  entity === e
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:text-ink",
                )}
              >
                {e}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {canWrite
              ? "Validated records are written straight into the vault."
              : "Business Systems and Products validate as a dry run — committing them arrives with the structured authoring tool."}
          </p>
        </fieldset>

        <div className="mt-5">
          <Label htmlFor="import-payload" className="text-sm">
            Import payload (JSON array or CSV)
          </Label>
          <Textarea
            id="import-payload"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            rows={12}
            spellCheck={false}
            placeholder='[{ "id": "FW-011", "title": "…", "type": "Framework", … }]  — or paste CSV with a header row'
            className="mt-2 rounded-xl font-mono text-xs"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button
            className="rounded-xl"
            disabled={!canWrite || importable.length === 0 || runImport.isPending}
            onClick={() => runImport.mutate()}
          >
            <Upload className="size-4" aria-hidden="true" />
            {runImport.isPending
              ? "Importing…"
              : `Import ${importable.length} valid record${importable.length === 1 ? "" : "s"}`}
          </Button>
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {report.rows.length} parsed · {report.validCount} valid · {report.errorCount} errors ·{" "}
            {report.warningCount} warnings
          </span>
        </div>

        {report.parseError && (
          <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
            Could not parse the payload: {report.parseError}
          </p>
        )}
      </section>

      {report.rows.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-display text-sm font-semibold text-ink">Validation report</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">Validation results for the pasted payload</caption>
              <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">ID</th>
                  <th scope="col" className="px-5 py-3 font-medium">Title</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                  <th scope="col" className="px-5 py-3 font-medium">Result</th>
                </tr>
              </thead>
              <tbody>
                {report.rows.map((r) => (
                  <tr key={`${r.index}-${r.id}`} className="border-t border-border align-top">
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{r.id}</td>
                    <td className="px-5 py-3 font-medium text-ink">{r.title}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={r.status as never} />
                    </td>
                    <td className="px-5 py-3">
                      {r.errors.length === 0 ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
                          <CheckCircle2 className="size-3.5" aria-hidden="true" />
                          Ready to import
                        </span>
                      ) : (
                        <ul className="space-y-1 text-xs text-destructive">
                          {r.errors.map((e) => (
                            <li key={e}>{e}</li>
                          ))}
                        </ul>
                      )}
                      {r.warnings.length > 0 && (
                        <ul className="mt-1.5 space-y-1 text-xs text-muted-foreground">
                          {r.warnings.map((w) => (
                            <li key={w} className="flex items-start gap-1.5">
                              <AlertTriangle className="mt-0.5 size-3 shrink-0 text-sky" aria-hidden="true" />
                              {w}
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
