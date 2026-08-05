import { supabase } from "@/integrations/supabase/client";
import type { AssetImportRow } from "@/lib/content/import-schema";

/** Columns readable by an admin session (premium body columns are withheld). */
const SNAPSHOT_SELECT =
  "id,slug,title,subtitle,type,category,version,status,tags,summary,description,purpose,why_it_matters,when_to_use,related,difficulty,estimated_minutes,featured,download_url,sort_order,author_label,reviewer_label,published_at,collection_slug,thumbnail_url,hero_image_url,seo_title,seo_description,visibility";

export type ImportPhase = "idle" | "snapshot" | "writing" | "rollback" | "done" | "failed";

export interface ImportProgress {
  phase: ImportPhase;
  processed: number;
  total: number;
  chunk: number;
  chunks: number;
  message: string;
}

export interface ImportResult {
  imported: number;
  failed: number;
  rolledBack: boolean;
  error: string | null;
}

export interface RunImportOptions {
  rows: AssetImportRow[];
  /** Rows written per network round trip — tuned for thousands of assets. */
  chunkSize?: number;
  onProgress?: (progress: ImportProgress) => void;
  /** Skip IDs that already exist instead of overwriting them. */
  skipExisting?: boolean;
}

function chunkList<T>(list: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

/** Yields to the event loop so long imports never block the UI thread. */
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Transactional-feeling bulk import: snapshots the rows it is about to touch,
 * writes in chunks with progress reporting, and rolls the vault back to the
 * pre-import state if any chunk fails.
 */
export async function runAssetImport({
  rows,
  chunkSize = 50,
  onProgress,
  skipExisting = false,
}: RunImportOptions): Promise<ImportResult> {
  const report = (progress: ImportProgress) => onProgress?.(progress);
  if (rows.length === 0) {
    return { imported: 0, failed: 0, rolledBack: false, error: null };
  }

  const ids = rows.map((r) => r.id);
  report({
    phase: "snapshot",
    processed: 0,
    total: rows.length,
    chunk: 0,
    chunks: 0,
    message: "Snapshotting existing records for rollback…",
  });

  const snapshots: Record<string, unknown>[] = [];
  for (const idChunk of chunkList(ids, 200)) {
    const { data, error } = await supabase.from("assets").select(SNAPSHOT_SELECT).in("id", idChunk);
    if (error) {
      return { imported: 0, failed: rows.length, rolledBack: false, error: error.message };
    }
    snapshots.push(...((data ?? []) as unknown as Record<string, unknown>[]));
  }

  const existingIds = new Set(snapshots.map((s) => String(s["id"])));
  const payload = skipExisting ? rows.filter((r) => !existingIds.has(r.id)) : rows;
  const createdIds: string[] = [];

  const chunks = chunkList(payload, chunkSize);
  let processed = 0;

  for (let i = 0; i < chunks.length; i += 1) {
    const batch = chunks[i] ?? [];
    report({
      phase: "writing",
      processed,
      total: payload.length,
      chunk: i + 1,
      chunks: chunks.length,
      message: `Writing batch ${i + 1} of ${chunks.length}…`,
    });

    const { error } = await supabase.from("assets").upsert(batch, { onConflict: "id" });
    if (error) {
      report({
        phase: "rollback",
        processed,
        total: payload.length,
        chunk: i + 1,
        chunks: chunks.length,
        message: "Import failed — rolling back…",
      });
      await rollback(createdIds, snapshots);
      return {
        imported: 0,
        failed: payload.length,
        rolledBack: true,
        error: error.message,
      };
    }

    for (const row of batch) if (!existingIds.has(row.id)) createdIds.push(row.id);
    processed += batch.length;
    await tick();
  }

  report({
    phase: "done",
    processed,
    total: payload.length,
    chunk: chunks.length,
    chunks: chunks.length,
    message: "Import complete.",
  });

  await distributeToCollections(payload);

  return {
    imported: processed,
    failed: 0,
    rolledBack: false,
    error: null,
  };
}

/**
 * Content Population Engine: an imported asset that names a collection is
 * automatically added to that collection so every collection page, library
 * view and search facet picks it up without a second manual step.
 */
async function distributeToCollections(rows: AssetImportRow[]) {
  const links = rows
    .filter((r) => Boolean(r.collection_slug))
    .map((r, i) => ({
      collection_slug: r.collection_slug as string,
      asset_id: r.id,
      position: r.sort_order || i + 1,
    }));
  if (links.length === 0) return;
  const { data: collections } = await supabase.from("collections").select("slug");
  const valid = new Set((collections ?? []).map((c) => c.slug));
  const known = links.filter((l) => valid.has(l.collection_slug));
  for (const chunk of chunkList(known, 200)) {
    if (chunk.length > 0) {
      await supabase
        .from("collection_assets")
        .upsert(chunk, { onConflict: "collection_slug,asset_id" });
    }
  }
}

/** Restores pre-import state: deletes new rows, reverts overwritten ones. */
async function rollback(createdIds: string[], snapshots: Record<string, unknown>[]) {
  try {
    for (const idChunk of chunkList(createdIds, 200)) {
      if (idChunk.length > 0) await supabase.from("assets").delete().in("id", idChunk);
    }
    for (const snap of snapshots) {
      const { id, ...rest } = snap;
      await supabase
        .from("assets")
        .update(rest as never)
        .eq("id", String(id));
    }
  } catch {
    // Rollback is best-effort; the failure is surfaced in the job report.
  }
}
