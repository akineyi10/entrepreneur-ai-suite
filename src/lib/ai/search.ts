import type { Asset } from "@/data/assets";
import type { BusinessSystem } from "@/data/systems";
import type { Product } from "@/lib/queries/commerce";

export type SearchKind = "asset" | "system" | "product";

export interface SearchHit {
  kind: SearchKind;
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  score: number;
}

export interface SearchGroup {
  key: string;
  label: string;
  hits: SearchHit[];
}

function score(query: string, haystack: string[], weights: number[]): number {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (terms.length === 0) return 1;
  let total = 0;
  haystack.forEach((field, i) => {
    const value = field.toLowerCase();
    for (const term of terms) {
      if (value.includes(term)) total += weights[i] ?? 1;
    }
  });
  return total;
}

export function searchEverything(
  query: string,
  input: { assets: Asset[]; systems: BusinessSystem[]; products: Product[] },
): SearchHit[] {
  const hits: SearchHit[] = [];

  for (const a of input.assets) {
    const s = score(
      query,
      [a.title, a.id, a.type, a.category, a.tags.join(" "), a.summary],
      [6, 6, 3, 3, 2, 1],
    );
    if (s > 0) {
      hits.push({
        kind: "asset",
        id: a.id,
        title: a.title,
        subtitle: a.summary,
        badge: a.type,
        score: s,
      });
    }
  }

  for (const sys of input.systems) {
    const s = score(query, [sys.title, sys.summary, sys.outcome], [6, 2, 2]);
    if (s > 0) {
      hits.push({
        kind: "system",
        id: sys.slug,
        title: sys.title,
        subtitle: sys.summary,
        badge: "Business System",
        score: s,
      });
    }
  }

  for (const p of input.products) {
    const s = score(query, [p.title, p.category, p.summary, p.subtitle], [6, 3, 2, 2]);
    if (s > 0) {
      hits.push({
        kind: "product",
        id: p.slug,
        title: p.title,
        subtitle: p.summary,
        badge: p.accessType === "Free" ? "Free product" : "Product",
        score: s,
      });
    }
  }

  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}

export function groupHits(hits: SearchHit[]): SearchGroup[] {
  const byBadge = new Map<string, SearchHit[]>();
  for (const hit of hits) {
    const list = byBadge.get(hit.badge) ?? [];
    list.push(hit);
    byBadge.set(hit.badge, list);
  }
  return [...byBadge.entries()]
    .map(([label, list]) => ({ key: label, label, hits: list }))
    .sort((a, b) => b.hits.length - a.hits.length || a.label.localeCompare(b.label));
}