import { useQuery } from "@tanstack/react-query";
import { assetsQuery } from "@/lib/queries/assets";
import { productsQuery } from "@/lib/queries/commerce";
import { systemsQuery } from "@/lib/queries/systems";
import { ASSET_TYPE_LABELS, type AssetType } from "@/data/assets";

export interface CatalogStats {
  assets: number;
  products: number;
  systems: number;
  categories: number;
  byType: Record<string, number>;
  typeSummary: string;
  isLoading: boolean;
  isError: boolean;
}

/**
 * Single source of truth for the catalogue numbers shown across the
 * marketing site and the app. Never hardcode asset counts in a component.
 */
export function useCatalogStats(): CatalogStats {
  const assets = useQuery(assetsQuery);
  const products = useQuery(productsQuery);
  const systems = useQuery(systemsQuery);

  const list = assets.data ?? [];
  const byType = list.reduce<Record<string, number>>((acc, a) => {
    acc[a.type] = (acc[a.type] ?? 0) + 1;
    return acc;
  }, {});

  const present = (Object.keys(byType) as AssetType[])
    .sort((a, b) => (byType[b] ?? 0) - (byType[a] ?? 0))
    .map((t) => (ASSET_TYPE_LABELS[t] ?? `${t}s`).toLowerCase());

  return {
    assets: list.length,
    // Count only storefront-visible products, matching the store page:
    // hidden products (is_active = false) are not sold and must not be
    // included in the public catalogue numbers.
    products: (products.data ?? []).filter((p) => p.is_active !== false).length,
    systems: (systems.data ?? []).length,
    categories: new Set(list.map((a) => a.category)).size,
    byType,
    typeSummary:
      present.length > 1
        ? `${present.slice(0, -1).join(", ")}, and ${present[present.length - 1]}`
        : (present[0] ?? "assets"),
    isLoading: assets.isLoading || products.isLoading || systems.isLoading,
    isError: Boolean(assets.error || products.error || systems.error),
  };
}
