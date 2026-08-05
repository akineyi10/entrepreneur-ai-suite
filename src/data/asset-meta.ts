import { ASSET_TYPES, assets, type Asset, type AssetDifficulty, type AssetType } from "./assets";

export type Difficulty = AssetDifficulty;

export const DIFFICULTIES: Difficulty[] = ["Beginner", "Intermediate", "Advanced"];

/** Demo-only metadata derived deterministically from the seeded asset catalogue. */
const baseMinutes: Record<AssetType, number> = {
  Framework: 45,
  Worksheet: 30,
  Prompt: 10,
  Diagram: 15,
  Template: 20,
  Dashboard: 25,
  "Case Study": 12,
  "Business System": 60,
  Course: 90,
  Download: 5,
};

function seq(id: string): number {
  const n = Number(id.split("-")[1] ?? "0");
  return Number.isFinite(n) ? n : 0;
}

export function difficultyOf(asset: Asset): Difficulty {
  if (asset.difficulty) return asset.difficulty;
  const i = (seq(asset.id) + (asset.type === "Framework" ? 1 : 0)) % 3;
  return DIFFICULTIES[i] as Difficulty;
}

export function estimatedMinutes(asset: Asset): number {
  if (asset.estimatedMinutes && asset.estimatedMinutes > 0) return asset.estimatedMinutes;
  return (baseMinutes[asset.type] ?? 20) + (seq(asset.id) % 3) * 5;
}

export function estimatedTime(asset: Asset): string {
  const m = estimatedMinutes(asset);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h}h ${r}m` : `${h}h`;
}

/**
 * Knowledge graph: explicit related links plus reverse links and same-category
 * neighbours, grouped by asset type. Demo data only.
 */
export function relatedGraph(asset: Asset, pool: Asset[] = assets): Record<AssetType, Asset[]> {
  const source = pool.length > 0 ? pool : assets;
  const ids = new Set(asset.related);
  for (const a of source) {
    if (a.related.includes(asset.id)) ids.add(a.id);
  }
  for (const a of source) {
    if (ids.size >= 8) break;
    if (a.id !== asset.id && a.category === asset.category) ids.add(a.id);
  }
  ids.delete(asset.id);

  const grouped = Object.fromEntries(ASSET_TYPES.map((t) => [t, [] as Asset[]])) as Record<
    AssetType,
    Asset[]
  >;
  for (const id of ids) {
    const found = source.find((a) => a.id === id);
    if (found) grouped[found.type].push(found);
  }
  return grouped;
}

export function relatedCount(asset: Asset, pool: Asset[] = assets): number {
  const groups = relatedGraph(asset, pool);
  return Object.values(groups).reduce((sum, list) => sum + list.length, 0);
}