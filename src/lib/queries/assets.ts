import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Asset, AssetStatus, AssetType } from "@/data/assets";

type AssetRow = {
  id: string;
  title: string;
  subtitle: string;
  type: string;
  category: string;
  version: string;
  status: string;
  tags: string[];
  summary: string;
  purpose: string;
  why_it_matters: string;
  when_to_use: string;
  steps: string[];
  ai_prompt: string;
  example: string;
  mistakes: string[];
  related: string[];
  created_at: string;
  updated_at: string;
};

const SELECT =
  "id,title,subtitle,type,category,version,status,tags,summary,purpose,why_it_matters,when_to_use,steps,ai_prompt,example,mistakes,related,created_at,updated_at";

export function toAsset(row: AssetRow): Asset {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    type: row.type as AssetType,
    category: row.category,
    version: row.version,
    status: row.status as AssetStatus,
    tags: row.tags ?? [],
    summary: row.summary,
    purpose: row.purpose,
    whyItMatters: row.why_it_matters,
    whenToUse: row.when_to_use,
    steps: row.steps ?? [],
    aiPrompt: row.ai_prompt,
    example: row.example,
    mistakes: row.mistakes ?? [],
    related: row.related ?? [],
    createdAt: row.created_at.slice(0, 10),
    updatedAt: row.updated_at.slice(0, 10),
  };
}

export const assetsQuery = queryOptions({
  queryKey: ["assets"],
  staleTime: 5 * 60 * 1000,
  queryFn: async (): Promise<Asset[]> => {
    const { data, error } = await supabase.from("assets").select(SELECT).order("id");
    if (error) throw error;
    return (data as AssetRow[]).map(toAsset);
  },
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
      return data ? toAsset(data as AssetRow) : null;
    },
  });
}

export function countsByType(list: Asset[]): Record<string, number> {
  return list.reduce<Record<string, number>>((acc, a) => {
    acc[a.type] = (acc[a.type] ?? 0) + 1;
    return acc;
  }, {});
}