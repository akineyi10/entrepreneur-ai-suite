import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { QUERY_TIMEOUT_MS, withTimeout } from "@/lib/queries/timeout";
import type { Asset, AssetDifficulty, AssetStatus, AssetType } from "@/data/assets";

type AssetRow = {
  id: string;
  slug?: string | null;
  title: string;
  subtitle: string;
  type: string;
  category: string;
  version: string;
  status: string;
  tags: string[];
  summary: string;
  description?: string | null;
  purpose: string;
  why_it_matters: string;
  when_to_use: string;
  steps?: string[] | null;
  ai_prompt?: string | null;
  example?: string | null;
  mistakes?: string[] | null;
  related: string[];
  created_at: string;
  updated_at: string;
  difficulty?: string | null;
  estimated_minutes?: number | null;
  featured?: boolean | null;
  download_url?: string | null;
  sort_order?: number | null;
  author_label?: string | null;
  reviewer_label?: string | null;
  published_at?: string | null;
  collection_slug?: string | null;
  thumbnail_url?: string | null;
  hero_image_url?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  visibility?: string | null;
};

/**
 * Premium body content (steps, ai_prompt, example, mistakes) is not readable
 * from the browser — it is served by the entitlement-checked
 * `get_asset_content` database function.
 */
export const ASSET_SELECT =
  "id,slug,title,subtitle,type,category,version,status,tags,summary,description,purpose,why_it_matters,when_to_use,related,created_at,updated_at,difficulty,estimated_minutes,featured,download_url,sort_order,author_label,reviewer_label,published_at,collection_slug,thumbnail_url,hero_image_url,seo_title,seo_description,visibility";
const SELECT = ASSET_SELECT;

export type PublicAssetRow = AssetRow;

/** PostgREST caps a single response at 1000 rows, so page through the catalogue. */
const PAGE_SIZE = 1000;

export function toAsset(row: AssetRow): Asset {
  return {
    id: row.id,
    slug: row.slug ?? undefined,
    title: row.title,
    subtitle: row.subtitle,
    type: row.type as AssetType,
    category: row.category,
    version: row.version,
    status: row.status as AssetStatus,
    tags: row.tags ?? [],
    summary: row.summary,
    description: row.description || row.summary,
    purpose: row.purpose,
    whyItMatters: row.why_it_matters,
    whenToUse: row.when_to_use,
    steps: row.steps ?? [],
    aiPrompt: row.ai_prompt ?? "",
    example: row.example ?? "",
    mistakes: row.mistakes ?? [],
    related: row.related ?? [],
    createdAt: row.created_at.slice(0, 10),
    updatedAt: row.updated_at.slice(0, 10),
    difficulty: (row.difficulty as AssetDifficulty | null) ?? undefined,
    estimatedMinutes: row.estimated_minutes ?? undefined,
    featured: row.featured ?? false,
    downloadUrl: row.download_url ?? null,
    sortOrder: row.sort_order ?? 0,
    author: row.author_label ?? undefined,
    reviewer: row.reviewer_label ?? null,
    publishedAt: row.published_at ? row.published_at.slice(0, 10) : null,
    collectionSlug: row.collection_slug ?? null,
    thumbnailUrl: row.thumbnail_url ?? null,
    heroImageUrl: row.hero_image_url ?? null,
    seoTitle: row.seo_title ?? null,
    seoDescription: row.seo_description ?? null,
    visibility: row.visibility ?? "public",
  };
}

async function fetchAssets(): Promise<Asset[]> {
  const rows: AssetRow[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("assets")
      .select(SELECT)
      .order("id")
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    const batch = (data ?? []) as AssetRow[];
    rows.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }
  return rows.map(toAsset);
}

export const assetsQuery = queryOptions({
  queryKey: ["assets"],
  staleTime: 5 * 60 * 1000,
  retry: 1,
  queryFn: () => withTimeout(fetchAssets(), QUERY_TIMEOUT_MS, "Assets request"),
});

export function assetQuery(assetId: string) {
  return queryOptions({
    queryKey: ["asset", assetId],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<Asset | null> => {
      const { data, error } = await supabase
        .from("assets")
        .select(SELECT)
        .eq("id", assetId)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      const asset = toAsset(data as AssetRow);

      const { data: content } = await supabase.rpc("get_asset_content", {
        _asset_id: assetId,
      });
      const body = Array.isArray(content) ? content[0] : null;
      if (!body) return { ...asset, locked: true };
      return {
        ...asset,
        steps: body.steps ?? [],
        aiPrompt: body.ai_prompt ?? "",
        example: body.example ?? "",
        mistakes: body.mistakes ?? [],
      };
    },
  });
}

export function countsByType(list: Asset[]): Record<string, number> {
  return list.reduce<Record<string, number>>((acc, a) => {
    acc[a.type] = (acc[a.type] ?? 0) + 1;
    return acc;
  }, {});
}