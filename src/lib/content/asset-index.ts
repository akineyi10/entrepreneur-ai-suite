import type { Asset, AssetType } from "@/data/assets";

/**
 * Permanent ID prefix registry for the Master Asset Index.
 * IDs are stable for the life of an asset: `F-001`, `BS-004`, `C-012`.
 */
export const ID_PREFIXES = {
  F: { label: "Framework", type: "Framework" as AssetType },
  W: { label: "Worksheet", type: "Worksheet" as AssetType },
  P: { label: "Prompt", type: "Prompt" as AssetType },
  T: { label: "Template", type: "Template" as AssetType },
  D: { label: "Diagram", type: "Diagram" as AssetType },
  BS: { label: "Business System", type: "Business System" as AssetType },
  C: { label: "Course", type: "Course" as AssetType },
} as const;

export type AssetPrefix = keyof typeof ID_PREFIXES;

/** Legacy two-letter prefixes still present in seeded demo data. */
const LEGACY_PREFIX: Record<string, AssetPrefix> = {
  FW: "F",
  WS: "W",
  PR: "P",
  TP: "T",
  DG: "D",
};

export const ASSET_ID_PATTERN = /^[A-Z]{1,3}-\d{3}$/;

export function isValidAssetId(id: string): boolean {
  return ASSET_ID_PATTERN.test(id.trim().toUpperCase());
}

/** Canonical prefix for an ID, resolving legacy prefixes. */
export function prefixOf(id: string): AssetPrefix | null {
  const raw = id.split("-")[0]?.toUpperCase() ?? "";
  if (raw in ID_PREFIXES) return raw as AssetPrefix;
  return LEGACY_PREFIX[raw] ?? null;
}

/** The expected asset type for an ID prefix, when the prefix is known. */
export function typeForId(id: string): AssetType | null {
  const prefix = prefixOf(id);
  return prefix ? ID_PREFIXES[prefix].type : null;
}

/** True when the ID prefix disagrees with the record's declared type. */
export function prefixMatchesType(id: string, type: AssetType): boolean {
  const expected = typeForId(id);
  return expected === null || expected === type;
}

/** Metadata completeness check surfaced in the admin index. */
export function missingMetadata(asset: Asset): string[] {
  const gaps: string[] = [];
  if (!asset.summary?.trim()) gaps.push("summary");
  if (!asset.category?.trim()) gaps.push("category");
  if ((asset.tags ?? []).length === 0) gaps.push("tags");
  if ((asset.related ?? []).length === 0) gaps.push("relationships");
  if (!asset.difficulty) gaps.push("difficulty");
  if (!asset.estimatedMinutes) gaps.push("estimated time");
  if (!asset.version?.trim()) gaps.push("version");
  if (!prefixMatchesType(asset.id, asset.type)) gaps.push("id prefix mismatch");
  return gaps;
}

/** Learning objectives derived from the asset's step list (demo data only). */
export function learningObjectives(asset: Asset): string[] {
  return (asset.steps ?? [])
    .slice(0, 4)
    .map((step) => step.replace(/^[A-Za-z ]+:\s*/, "").split(/(?<=\.)\s/)[0] ?? step)
    .filter(Boolean);
}

export interface RelatedGroup {
  key: string;
  heading: string;
  assets: Asset[];
}

const GROUPS: { heading: string; types: AssetType[] }[] = [
  { heading: "Related frameworks", types: ["Framework"] },
  { heading: "Related worksheets", types: ["Worksheet"] },
  { heading: "Related prompts", types: ["Prompt"] },
  { heading: "Related templates", types: ["Template", "Diagram"] },
  { heading: "Related courses", types: ["Course", "Business System"] },
  { heading: "Other related assets", types: ["Dashboard", "Case Study", "Download"] },
];

/**
 * Relationship engine: resolves an asset's `related` IDs against the index and
 * groups them by asset family so every detail page renders the same sections.
 */
export function groupRelated(asset: Asset, pool: Asset[]): RelatedGroup[] {
  const byId = new Map(pool.map((a) => [a.id, a]));
  const direct = (asset.related ?? []).map((id) => byId.get(id)).filter((a): a is Asset => Boolean(a));
  // Backlinks: assets that point at this one are related too.
  const backlinks = pool.filter(
    (a) => a.id !== asset.id && (a.related ?? []).includes(asset.id) && !direct.includes(a),
  );
  const all = [...direct, ...backlinks];

  return GROUPS.map((group) => ({
    key: group.heading,
    heading: group.heading,
    assets: all.filter((a) => group.types.includes(a.type)),
  })).filter((group) => group.assets.length > 0);
}
