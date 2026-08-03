import { useQuery } from "@tanstack/react-query";
import { assetsQuery } from "@/lib/queries/assets";
import { systemsQuery } from "@/lib/queries/systems";
import { productsQuery } from "@/lib/queries/commerce";
import { useFavorites, useGoals, useProgress } from "@/lib/queries/user-data";
import type { CopilotContext } from "./types";

export function useCopilotContext() {
  const assets = useQuery(assetsQuery);
  const systems = useQuery(systemsQuery);
  const products = useQuery(productsQuery);
  const { ids: favorites } = useFavorites();
  const { goals } = useGoals();
  const { records } = useProgress();

  const context: CopilotContext = {
    assets: assets.data ?? [],
    systems: systems.data ?? [],
    products: products.data ?? [],
    goals: goals.filter((g) => g.selected).map((g) => g.goal_id),
    favorites,
  };

  return {
    context,
    progress: records,
    isLoading: assets.isLoading || systems.isLoading,
    error: assets.error ?? systems.error ?? null,
  };
}