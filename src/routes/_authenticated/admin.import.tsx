import { useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileJson,
  History,
  Link2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/vault/StatusBadge";
import { useAuth } from "@/hooks/use-auth";
import { assetsQuery } from "@/lib/queries/assets";
import {
  ENTITY_TEMPLATES,
  IMPORT_ENTITIES,
  LIVE_IMPORT_ENTITIES,
  validateImport,
  type ImportEntity,
} from "@/lib/content/import-schema";
import { csvTemplate, jsonTemplate } from "@/lib/content/import-templates";
import { runAssetImport, type ImportProgress } from "@/lib/content/import-runner";
import { collection001Placeholders } from "@/lib/content/collection-001-placeholders";
import { useImportJobs, useRecordImportJob, useRefreshCatalog } from "@/lib/queries/import-jobs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/import")({
  component: AdminImport,
});

function download(filename: string, contents: string, mime: string) {
  const blob = new Blob([contents], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function AdminImport() {
  const { user } = useAuth();
  const fileInput = useRef<HTMLInputElement>(null);
  const [entity, setEntity] = useState<ImportEntity>("Frameworks");
  const [raw, setRaw] = useState("");
  const [filename, setFilename] = useState<string | null>(null);
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  const [running, setRunning] = useState(false);

  const existing = useQuery(assetsQuery);
  const jobs = useImportJobs();
  const recordJob = useRecordImportJob();
  const refreshCatalog = useRefreshCatalog();

  const knownIds = useMemo(() => (existing.data ?? []).map((a) => a.id), [existing.data]);
  const knownSlugs = useMemo(() => {
    const map: Record<string, string> = {};
    for (const a of existing.data ?? []) if (a.slug) map[a.slug] = a.id;
    return map;
  }, [existing.data]);
  const report = useMemo(
    () => validateImport(raw, entity, { knownIds, knownSlugs, autoLink: true }),
    [raw, entity, knownIds, knownSlugs],
  );

  const template = ENTITY_TEMPLATES[entity];
  const canWrite = LIVE_IMPORT_ENTITIES.includes(entity);
  const importable = report.rows
    .map((r) => r.row)
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
  const autoLinkedCount = report.rows.filter((r) => r.autoLinked.length > 0).length;

  async function handleFile(file: File) {
    const text = await file.text();
    setRaw(text);
    setFilename(file.name);
  }

  async function commit(rows = importable, options: { skipExisting?: boolean; label?: string } = {}) {
    if (!user) return;
    setRunning(true);
    const startedAt = new Date().toISOString();
    try {
      const result = await runAssetImport({
        rows,
        chunkSize: 50,
        onProgress: setProgress,
        ...(options.skipExisting ? { skipExisting: true } : {}),
      });
      await recordJob.mutateAsync({
        userId: user.id,
        entity: options.label ?? entity,
        sourceFormat: report.format ?? "json",
        filename,
        totalRows: rows.length,
        validRows: rows.length,
        importedRows: result.imported,
        failedRows: result.failed,
        status: result.rolledBack ? "rolled_back" : result.error ? "failed" : "succeeded",
        errorMessage: result.error,
        rows: report.rows,
        startedAt,
      });
      refreshCatalog();
      if (result.error) {
        toast.error(result.rolledBack ? "Import rolled back" : "Import failed", {
          description: result.error,
        });
      } else {
        toast.success(`${result.imported} record${result.imported === 1 ? "" : "s"} imported`, {
          description: "Library, Vault, Store, Dashboard and Search have been refreshed.",
        });
        if (!options.skipExisting) {
          setRaw("");
          setFilename(null);
        }
      }
    } catch (e) {
      toast.error("Import failed", { description: (e as Error).message });
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">Import Center</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Upload a CSV or JSON file — or paste a payload — to bulk import a collection. Rows are
              validated, slugged and auto-linked across the module chain before anything is written,
              and a failed batch rolls the vault back to its previous state.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => download(`${entity.toLowerCase().replace(/\s+/g, "-")}-template.csv`, csvTemplate(entity), "text/csv")}
            >
              <Download className="size-4" aria-hidden="true" />
              CSV template
            </Button>
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => download(`${entity.toLowerCase().replace(/\s+/g, "-")}-template.json`, jsonTemplate(entity), "application/json")}
            >
              <FileJson className="size-4" aria-hidden="true" />
              JSON template
            </Button>
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Import template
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
            {template.description} IDs use the <span className="font-mono">{template.idPrefix}-</span>
            prefix. Required: {template.required.join(", ")}.
            {!canWrite && " This entity validates as a dry run."}
          </p>
        </fieldset>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <input
            ref={fileInput}
            type="file"
            accept=".csv,.json,text/csv,application/json"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
              e.target.value = "";
            }}
          />
          <Button variant="outline" className="rounded-xl" onClick={() => fileInput.current?.click()}>
            <Upload className="size-4" aria-hidden="true" />
            Upload CSV or JSON
          </Button>
          {filename && <span className="text-xs text-muted-foreground">{filename}</span>}
        </div>

        <div className="mt-4">
          <Label htmlFor="import-payload" className="text-sm">
            Import payload (JSON array or CSV)
          </Label>
          <Textarea
            id="import-payload"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            rows={10}
            spellCheck={false}
            placeholder='[{ "id": "F-011", "title": "…", "type": "Framework", … }]  — or paste CSV with a header row'
            className="mt-2 rounded-xl font-mono text-xs"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button
            className="rounded-xl"
            disabled={!canWrite || importable.length === 0 || running}
            onClick={() => void commit()}
          >
            <Upload className="size-4" aria-hidden="true" />
            {running
              ? "Importing…"
              : `Import ${importable.length} valid record${importable.length === 1 ? "" : "s"}`}
          </Button>
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {report.rows.length} parsed · {report.validCount} valid · {report.errorCount} errors ·{" "}
            {report.warningCount} warnings · {report.duplicateIds.length} duplicate IDs ·{" "}
            {report.duplicateSlugs.length} duplicate slugs
          </span>
          {autoLinkedCount > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
              <Link2 className="size-3.5" aria-hidden="true" />
              {autoLinkedCount} rows auto-linked
            </span>
          )}
        </div>

        {progress && running && (
          <div className="mt-4">
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{
                  width: `${progress.total ? Math.round((progress.processed / progress.total) * 100) : 0}%`,
                }}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">
              {progress.message} ({progress.processed}/{progress.total})
            </p>
          </div>
        )}

        {report.parseError && (
          <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
            Could not parse the payload: {report.parseError}
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
        <h2 className="font-display text-sm font-semibold text-ink">
          Collection 001 — Business Foundations™ placeholders
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Reserves F-001–F-025, W-001–W-025, P-001–P-025, T-001–T-025 and D-001–D-025 with linked
          placeholder records. Existing content is skipped, never overwritten.
        </p>
        <Button
          variant="outline"
          className="mt-4 rounded-xl"
          disabled={running}
          onClick={() =>
            void commit(collection001Placeholders(), {
              skipExisting: true,
              label: "Collection 001 placeholders",
            })
          }
        >
          Seed missing placeholder IDs
        </Button>
      </section>

      {report.rows.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-display text-sm font-semibold text-ink">Preview & validation report</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <caption className="sr-only">Validation results for the payload</caption>
              <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">ID</th>
                  <th scope="col" className="px-5 py-3 font-medium">Title</th>
                  <th scope="col" className="px-5 py-3 font-medium">Slug</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                  <th scope="col" className="px-5 py-3 font-medium">Result</th>
                </tr>
              </thead>
              <tbody>
                {report.rows.map((r) => (
                  <tr key={`${r.index}-${r.id}`} className="border-t border-border align-top">
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{r.id}</td>
                    <td className="px-5 py-3 font-medium text-ink">{r.title}</td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{r.slug}</td>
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
                      {r.autoLinked.length > 0 && (
                        <p className="mt-1.5 text-xs text-primary">
                          Auto-linked: {r.autoLinked.join(", ")}
                        </p>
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

      <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft">
        <div className="flex items-center gap-2 border-b border-border px-5 py-4">
          <History className="size-4 text-muted-foreground" aria-hidden="true" />
          <h2 className="font-display text-sm font-semibold text-ink">Upload history</h2>
        </div>
        {jobs.data && jobs.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">Previous bulk imports</caption>
              <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">When</th>
                  <th scope="col" className="px-5 py-3 font-medium">Entity</th>
                  <th scope="col" className="px-5 py-3 font-medium">Source</th>
                  <th scope="col" className="px-5 py-3 font-medium">Rows</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {jobs.data.map((job) => (
                  <tr key={job.id} className="border-t border-border align-top">
                    <td className="px-5 py-3 text-xs text-muted-foreground">
                      {new Date(job.startedAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 font-medium text-ink">{job.entity}</td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">
                      {job.filename ?? job.sourceFormat.toUpperCase()}
                    </td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">
                      {job.importedRows}/{job.totalRows} imported
                      {job.failedRows > 0 ? ` · ${job.failedRows} failed` : ""}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={cn(
                          "text-xs font-medium",
                          job.status === "succeeded" ? "text-success" : "text-destructive",
                        )}
                      >
                        {job.status.replace(/_/g, " ")}
                      </span>
                      {job.errorMessage && (
                        <p className="mt-1 text-xs text-muted-foreground">{job.errorMessage}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-6 text-sm text-muted-foreground">
            No imports recorded yet. Your first upload will appear here with its validation report.
          </p>
        )}
      </section>
    </div>
  );
}
