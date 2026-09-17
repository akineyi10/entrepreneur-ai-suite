import type { Asset } from "@/data/assets";
import { difficultyOf, estimatedMinutes, estimatedTime } from "@/data/asset-meta";
import type { ProgressRecord } from "@/lib/queries/user-data";

/* -------------------------------------------------------------- progress */

export type ProgressState = "not_started" | "in_progress" | "completed";

export const PROGRESS_LABELS: Record<ProgressState, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
};

export const PROGRESS_PERCENT: Record<ProgressState, number> = {
  not_started: 0,
  in_progress: 50,
  completed: 100,
};

export function progressStateOf(records: ProgressRecord[], assetId: string): ProgressState {
  const record = records.find((r) => r.entity_type === "asset" && r.entity_id === assetId);
  if (!record) return "not_started";
  if (record.progress >= 100) return "completed";
  if (record.progress > 0) return "in_progress";
  return "not_started";
}

export function completedAssetIds(records: ProgressRecord[]): Set<string> {
  return new Set(
    records.filter((r) => r.entity_type === "asset" && r.progress >= 100).map((r) => r.entity_id),
  );
}

/* ------------------------------------------------------------ presentation */

/** Approximate reading time for the written portion of an asset. */
export function readingTime(asset: Asset): string {
  const words = [asset.summary, asset.description, asset.purpose, asset.whyItMatters, asset.whenToUse]
    .filter(Boolean)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

const NEW_WINDOW_DAYS = 30;

export function isNewAsset(asset: Asset, now: Date = new Date()): boolean {
  const stamp = asset.publishedAt ?? asset.createdAt;
  if (!stamp) return false;
  const published = new Date(stamp).getTime();
  if (Number.isNaN(published)) return false;
  return (now.getTime() - published) / 86_400_000 <= NEW_WINDOW_DAYS;
}

/** Deterministic relevance tie-breaker; never presented as customer usage telemetry. */
export function popularityScore(asset: Asset): number {
  const seed = Number(asset.id.replace(/\D/g, "")) || 1;
  return (asset.featured ? 400 : 0) + ((seed * 37) % 260) + asset.related.length * 12;
}

/* ------------------------------------------------------------------ sorting */

export const ASSET_SORTS = {
  recommended: "Recommended",
  newest: "Newest",
  featured: "Featured",
  most_viewed: "Popular picks",
  most_downloaded: "Download-ready first",
  quickest: "Quickest first",
  alpha: "A–Z",
} as const;

export type AssetSort = keyof typeof ASSET_SORTS;

export function isAssetSort(value: unknown): value is AssetSort {
  return typeof value === "string" && value in ASSET_SORTS;
}

export function sortAssets(list: Asset[], sort: AssetSort): Asset[] {
  const out = [...list];
  const time = (a: Asset) => new Date(a.publishedAt ?? a.updatedAt ?? a.createdAt).getTime() || 0;
  switch (sort) {
    case "newest":
      return out.sort((a, b) => time(b) - time(a));
    case "featured":
      return out.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || time(b) - time(a));
    case "most_viewed":
      return out.sort((a, b) => popularityScore(b) - popularityScore(a));
    case "most_downloaded":
      return out.sort(
        (a, b) =>
          Number(Boolean(b.downloadUrl)) - Number(Boolean(a.downloadUrl)) ||
          popularityScore(b) - popularityScore(a),
      );
    case "quickest":
      return out.sort((a, b) => estimatedMinutes(a) - estimatedMinutes(b));
    case "alpha":
      return out.sort((a, b) => a.title.localeCompare(b.title));
    default:
      return out.sort(
        (a, b) =>
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          (a.sortOrder ?? 999) - (b.sortOrder ?? 999) ||
          a.id.localeCompare(b.id),
      );
  }
}

/* ---------------------------------------------------------------- downloads */

export interface DownloadFile {
  label: string;
  url: string | null;
  format: string;
  sizeLabel: string;
}

const FORMAT_BY_TYPE: Record<string, string> = {
  Worksheet: "PDF",
  Template: "DOCX",
  Prompt: "TXT",
  Diagram: "PNG",
  Dashboard: "XLSX",
  Framework: "PDF",
  "Case Study": "PDF",
};

/** File metadata for the download centre; url is null when nothing is attached. */
export function downloadFilesFor(asset: Asset): DownloadFile[] {
  const format = FORMAT_BY_TYPE[asset.type] ?? "PDF";
  const guessedKb = 120 + (Number(asset.id.replace(/\D/g, "")) % 40) * 18;
  return [
    {
      label: `${asset.title} (${format})`,
      url: asset.downloadUrl ?? null,
      format,
      sizeLabel: asset.downloadUrl ? `${guessedKb} KB` : "Not attached",
    },
  ];
}

/* ----------------------------------------------------------------- sharing */

export function assetShareUrl(asset: Asset): string {
  if (typeof window === "undefined") return `/vault/${asset.id}`;
  return `${window.location.origin}/vault/${asset.id}`;
}

/* --------------------------------------------------- activity recommendations */

export interface ActivityInput {
  pool: Asset[];
  favorites: string[];
  recentIds: string[];
  progress: ProgressRecord[];
}

/**
 * Relationship-first recommendations: assets connected to what the member has
 * favourited or opened recently, then same-category neighbours. Never returns
 * an asset the member already completed.
 */
export function recommendFromActivity(input: ActivityInput, limit = 6): Asset[] {
  const byId = new Map(input.pool.map((a) => [a.id, a]));
  const done = completedAssetIds(input.progress);
  const seeds = [...input.favorites, ...input.recentIds].map((id) => byId.get(id)).filter(Boolean) as Asset[];
  const seen = new Set<string>([...input.favorites, ...input.recentIds]);
  const out: Asset[] = [];

  const push = (asset: Asset | undefined) => {
    if (!asset || seen.has(asset.id) || done.has(asset.id) || out.length >= limit) return;
    seen.add(asset.id);
    out.push(asset);
  };

  for (const seed of seeds) {
    for (const id of seed.related) push(byId.get(id));
    for (const candidate of input.pool) {
      if (candidate.category === seed.category) push(candidate);
    }
  }
  for (const candidate of sortAssets(input.pool, "featured")) push(candidate);

  return out.slice(0, limit);
}

export function assetMetaLine(asset: Asset): string {
  return `${difficultyOf(asset)} · ${estimatedTime(asset)} · v${asset.version}`;
}
