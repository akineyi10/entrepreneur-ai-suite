import { useQuery } from "@tanstack/react-query";
import { assetsQuery } from "@/lib/queries/assets";
import { systemsQuery } from "@/lib/queries/systems";
import { productsQuery } from "@/lib/queries/commerce";
import { useFavorites, useGoals, useProgress } from "@/lib/queries/user-data";
import {
  useBusinessOutputs,
  useBusinessProfile,
  useRoadmap,
  type BusinessOutputRecord,
} from "@/lib/activation/use-activation";
import { goalLabel, stageLabel } from "@/lib/activation/catalog";
import type { CopilotContext } from "./types";

/**
 * Most recent saved outputs within a strict character budget. The copilot
 * server caps every message at 12,000 characters and the saved outputs ride
 * inside the system message alongside the prompt and business context, so
 * the outputs share a 7,500-character budget — key facts sit at the top of
 * each output, so leading truncation keeps what matters.
 */
function budgetOutputs(
  outputs: BusinessOutputRecord[],
): { title: string; outputType: string; content: string }[] {
  const BUDGET = 7_500;
  const picked: { title: string; outputType: string; content: string }[] = [];
  let used = 0;
  for (const o of outputs.slice(0, 8)) {
    const remaining = BUDGET - used;
    if (remaining <= 0) break;
    const content = o.content.slice(0, Math.min(1_500, remaining));
    picked.push({ title: o.title, outputType: o.output_type, content });
    used += content.length;
  }
  return picked;
}

export function useCopilotContext() {
  const assets = useQuery(assetsQuery);
  const systems = useQuery(systemsQuery);
  const products = useQuery(productsQuery);
  const { ids: favorites } = useFavorites();
  const { goals } = useGoals();
  const { records } = useProgress();
  const { profile: business } = useBusinessProfile();
  const roadmap = useRoadmap();
  const { outputs } = useBusinessOutputs();

  const context: CopilotContext = {
    assets: assets.data ?? [],
    systems: systems.data ?? [],
    products: products.data ?? [],
    goals: goals.filter((g) => g.selected).map((g) => g.goal_id),
    favorites,
    // Only customer-entered business facts are shared — never billing or account data.
    business: business
      ? {
          businessName: business.has_business_name === false ? null : business.business_name,
          industry: business.industry,
          stage: business.business_stage ? stageLabel(business.business_stage) : null,
          targetCustomer: business.target_customer,
          primaryOffer: business.primary_offer,
          primaryGoal: business.primary_objective ? goalLabel(business.primary_objective) : null,
          currentMilestone: roadmap.current?.title ?? null,
          nextMilestone: roadmap.next?.title ?? null,
          completedMilestones: roadmap.completedCount,
          totalMilestones: roadmap.totalCount,
          hasStarted: roadmap.hasStarted,
          isComplete: roadmap.isComplete,
        // The member's own saved work is the copilot's ground truth, kept
        // inside a strict budget (see budgetOutputs above). It must live
        // here, inside the business context: the provider reads
        // business.savedOutputs, and CopilotBusinessContext requires it.
        savedOutputs: budgetOutputs(outputs),
        }
      : null,
    progress: records.map((r) => ({
      systemId: r.system_id,
      assetId: r.asset_id,
      status: r.status,
    })),
  };

  return {
    context,
    progress: records,
    isLoading: assets.isLoading || systems.isLoading,
    error: assets.error ?? systems.error ?? null,
  };
}
