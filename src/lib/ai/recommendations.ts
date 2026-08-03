import type { Asset, AssetType } from "@/data/assets";
import { difficultyOf, estimatedTime } from "@/data/asset-meta";
import type { BusinessSystem } from "@/data/systems";
import type { ProgressRecord } from "@/lib/queries/user-data";

export interface Recommendation {
  assetId: string;
  title: string;
  type: AssetType;
  reason: string;
  difficulty: string;
  estimatedTime: string;
}

export interface RecommendationInput {
  assets: Asset[];
  systems: BusinessSystem[];
  goals: string[];
  favorites: string[];
  progress: ProgressRecord[];
}

const PRIORITY: AssetType[] = ["Framework", "Worksheet", "Prompt", "Template", "Diagram"];

function progressFor(records: ProgressRecord[], entityId: string): number {
  return records.find((r) => r.entity_id === entityId)?.progress ?? 0;
}

/** Picks the active system from saved goals, else the least-complete system. */
export function activeSystem(input: RecommendationInput): BusinessSystem | undefined {
  const bySlug = new Map(input.systems.map((s) => [s.slug, s]));
  for (const goal of input.goals) {
    const match = bySlug.get(goal);
    if (match) return match;
  }
  return [...input.systems].sort(
    (a, b) => progressFor(input.progress, a.slug) - progressFor(input.progress, b.slug),
  )[0];
}

/**
 * Deterministic recommendation engine — suggestions ordered by how directly
 * they unblock the active system, then favourites, then coverage by type.
 */
export function recommend(input: RecommendationInput, limit = 4): Recommendation[] {
  const byId = new Map(input.assets.map((a) => [a.id, a]));
  const system = activeSystem(input);
  const done = new Set(input.progress.filter((r) => r.progress >= 100).map((r) => r.entity_id));
  const out: Recommendation[] = [];
  const used = new Set<string>();

  const push = (asset: Asset | undefined, reason: string) => {
    if (!asset || used.has(asset.id) || done.has(asset.id) || out.length >= limit) return;
    used.add(asset.id);
    out.push({
      assetId: asset.id,
      title: asset.title,
      type: asset.type,
      reason,
      difficulty: difficultyOf(asset),
      estimatedTime: estimatedTime(asset),
    });
  };

  if (system) {
    for (const step of system.steps) push(byId.get(step.assetId), `Next step in ${system.title}.`);
  }

  for (const fav of input.favorites) {
    const asset = byId.get(fav);
    if (!asset) continue;
    const neighbour = input.assets.find(
      (a) => a.id !== asset.id && a.category === asset.category && !used.has(a.id),
    );
    push(neighbour, `Pairs with a favourite you saved: ${asset.title}.`);
  }

  for (const type of PRIORITY) {
    const asset = input.assets.find((a) => a.type === type && !used.has(a.id));
    push(asset, `A strong ${type.toLowerCase()} to build momentum this week.`);
  }

  return out.slice(0, limit);
}

export interface Insight {
  id: string;
  label: string;
  value: string;
  detail: string;
}

export function buildInsights(input: RecommendationInput): Insight[] {
  const system = activeSystem(input);
  const started = input.progress.filter((r) => r.progress > 0).length;
  const completed = input.progress.filter((r) => r.progress >= 100).length;
  const avg =
    input.progress.length > 0
      ? Math.round(input.progress.reduce((sum, r) => sum + r.progress, 0) / input.progress.length)
      : 0;

  return [
    {
      id: "focus",
      label: "Current focus",
      value: system?.title ?? "Pick a goal",
      detail: system ? system.outcome : "Choose a goal so the copilot can sequence your next steps.",
    },
    {
      id: "momentum",
      label: "Momentum",
      value: `${avg}%`,
      detail: `${started} item${started === 1 ? "" : "s"} in progress · ${completed} completed`,
    },
    {
      id: "saved",
      label: "Saved for later",
      value: String(input.favorites.length),
      detail: "Favourites the copilot uses to shape recommendations.",
    },
  ];
}