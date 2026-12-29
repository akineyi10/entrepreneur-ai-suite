import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { QUERY_TIMEOUT_MS, withTimeout } from "@/lib/queries/timeout";
import type { BusinessSystem } from "@/data/systems";

async function fetchSystems(): Promise<BusinessSystem[]> {
    const { data, error } = await supabase
      .from("business_systems")
      .select(
        "slug,title,summary,outcome,difficulty,estimated_time,demo_progress,sort_order,business_system_steps(label,asset_id,position)",
      )
      .order("sort_order");
    if (error) throw error;

    // Real progress: share of a system's step assets the member has completed.
    const { data: session } = await supabase.auth.getSession();
    let completed = new Set<string>();
    if (session.session) {
      const { data: progress } = await supabase
        .from("user_progress")
        .select("entity_id,progress")
        .eq("entity_type", "asset")
        .gte("progress", 100);
      completed = new Set((progress ?? []).map((p) => p.entity_id));
    }

    return (data ?? []).map((row) => {
      const steps = [...(row.business_system_steps ?? [])].sort((a, b) => a.position - b.position);
      const trackable = steps.filter((s) => s.asset_id);
      const done = trackable.filter((s) => completed.has(s.asset_id ?? "")).length;
      const progress =
        session.session && trackable.length > 0
          ? Math.round((done / trackable.length) * 100)
          : session.session
            ? 0
            : row.demo_progress;
      return {
      slug: row.slug,
      title: row.title,
      summary: row.summary,
      outcome: row.outcome,
      difficulty: row.difficulty as BusinessSystem["difficulty"],
      estimatedTime: row.estimated_time,
        progress,
        steps: steps.map((s) => ({ label: s.label, assetId: s.asset_id ?? "" })),
      };
    });
}

export const systemsQuery = queryOptions({
  queryKey: ["business-systems"],
  staleTime: 60 * 1000,
  retry: 1,
  queryFn: () => withTimeout(fetchSystems(), QUERY_TIMEOUT_MS, "Business systems request"),
});