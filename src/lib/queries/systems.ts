import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { BusinessSystem } from "@/data/systems";

export const systemsQuery = queryOptions({
  queryKey: ["business-systems"],
  staleTime: 5 * 60 * 1000,
  queryFn: async (): Promise<BusinessSystem[]> => {
    const { data, error } = await supabase
      .from("business_systems")
      .select(
        "slug,title,summary,outcome,difficulty,estimated_time,demo_progress,sort_order,business_system_steps(label,asset_id,position)",
      )
      .order("sort_order");
    if (error) throw error;
    return (data ?? []).map((row) => ({
      slug: row.slug,
      title: row.title,
      summary: row.summary,
      outcome: row.outcome,
      difficulty: row.difficulty as BusinessSystem["difficulty"],
      estimatedTime: row.estimated_time,
      progress: row.demo_progress,
      steps: [...(row.business_system_steps ?? [])]
        .sort((a, b) => a.position - b.position)
        .map((s) => ({ label: s.label, assetId: s.asset_id ?? "" })),
    }));
  },
});