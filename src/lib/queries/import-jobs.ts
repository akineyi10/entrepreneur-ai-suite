import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { ValidatedRow } from "@/lib/content/import-schema";

export interface ImportJob {
  id: string;
  entity: string;
  sourceFormat: string;
  filename: string | null;
  totalRows: number;
  validRows: number;
  importedRows: number;
  failedRows: number;
  status: string;
  errorMessage: string | null;
  report: { id: string; errors: string[] }[];
  startedAt: string;
  finishedAt: string | null;
}

type JobRow = {
  id: string;
  entity: string;
  source_format: string;
  filename: string | null;
  total_rows: number;
  valid_rows: number;
  imported_rows: number;
  failed_rows: number;
  status: string;
  error_message: string | null;
  report: unknown;
  started_at: string;
  finished_at: string | null;
};

function toJob(row: JobRow): ImportJob {
  return {
    id: row.id,
    entity: row.entity,
    sourceFormat: row.source_format,
    filename: row.filename,
    totalRows: row.total_rows,
    validRows: row.valid_rows,
    importedRows: row.imported_rows,
    failedRows: row.failed_rows,
    status: row.status,
    errorMessage: row.error_message,
    report: Array.isArray(row.report) ? (row.report as ImportJob["report"]) : [],
    startedAt: row.started_at,
    finishedAt: row.finished_at,
  };
}

/** Upload history for the Admin Import Center. */
export function useImportJobs(limit = 20) {
  return useQuery({
    queryKey: ["import-jobs", limit],
    queryFn: async (): Promise<ImportJob[]> => {
      const { data, error } = await supabase
        .from("import_jobs")
        .select(
          "id,entity,source_format,filename,total_rows,valid_rows,imported_rows,failed_rows,status,error_message,report,started_at,finished_at",
        )
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data as JobRow[]).map(toJob);
    },
  });
}

export interface RecordJobInput {
  userId: string;
  entity: string;
  sourceFormat: string;
  filename: string | null;
  totalRows: number;
  validRows: number;
  importedRows: number;
  failedRows: number;
  status: "succeeded" | "failed" | "rolled_back" | "dry_run";
  errorMessage?: string | null;
  rows: ValidatedRow[];
  startedAt: string;
}

/**
 * Invalidates every surface that reads catalogue data so Library, Vault,
 * Store, Dashboard, Homepage metrics and Search refresh after an import.
 */
export function useRefreshCatalog() {
  const queryClient = useQueryClient();
  return () => {
    for (const key of [
      ["assets"],
      ["asset"],
      ["collections"],
      ["products"],
      ["business-systems"],
      ["asset-versions"],
      ["admin"],
      ["import-jobs"],
    ]) {
      void queryClient.invalidateQueries({ queryKey: key });
    }
  };
}

/** Writes an entry into the import history log. */
export function useRecordImportJob() {
  const refresh = useRefreshCatalog();
  return useMutation({
    mutationFn: async (input: RecordJobInput) => {
      const failures = input.rows
        .filter((r) => r.errors.length > 0)
        .slice(0, 200)
        .map((r) => ({ id: r.id, errors: r.errors }));
      const { error } = await supabase.from("import_jobs").insert({
        created_by: input.userId,
        entity: input.entity,
        source_format: input.sourceFormat,
        filename: input.filename,
        total_rows: input.totalRows,
        valid_rows: input.validRows,
        imported_rows: input.importedRows,
        failed_rows: input.failedRows,
        status: input.status,
        error_message: input.errorMessage ?? null,
        report: failures,
        started_at: input.startedAt,
        finished_at: new Date().toISOString(),
      });
      if (error) throw error;
    },
    onSuccess: refresh,
  });
}
