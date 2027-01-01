import { useQuery } from "@tanstack/react-query";
import { assetsQuery } from "@/lib/queries/assets";
import { systemsQuery } from "@/lib/queries/systems";
import { productsQuery } from "@/lib/queries/commerce";
import { useFavorites, useGoals, useProgress } from "@/lib/queries/user-data";
import { useBusinessOutputs, useBusinessProfile, useRoadmap } from "@/lib/activation/use-activation";
import { goalLabel, stageLabel } from "@/lib/activation/catalog";
import type { CopilotContext } from "./types";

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
        // The member's own saved work is the copilot's ground truth. Cap the
        // payload so a long history can't crowd out the conversation.
        savedOutputs: outputs.slice(0, 8).map((o) => ({
          title: o.title,
          outputType: o.output_type,
          content: o.content.slice(0, 2000),
        })),
        }
      : null,
  };

  return {
    context,
    progress: records,
    isLoading: assets.isLoading || systems.isLoading,
    error: assets.error ?? systems.error ?? null,
  };
}
