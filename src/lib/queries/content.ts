import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface AssetVersion {
  version: string;
  releasedOn: string;
  changeSummary: string;
  author: string;
}

export interface CollectionRecord {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  kind: string;
  estimatedTime: string;
  assetIds: string[];
}

export function assetVersionsQuery(assetId: string) {
  return queryOptions({
    queryKey: ["asset-versions", assetId],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<AssetVersion[]> => {
      const { data, error } = await supabase
        .from("asset_versions")
        .select("version,released_on,change_summary,author_label")
        .eq("asset_id", assetId)
        .order("released_on", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((r) => ({
        version: r.version,
        releasedOn: r.released_on,
        changeSummary: r.change_summary,
        author: r.author_label,
      }));
    },
  });
}

export const collectionsQuery = queryOptions({
  queryKey: ["collections"],
  staleTime: 5 * 60 * 1000,
  queryFn: async (): Promise<CollectionRecord[]> => {
    const { data, error } = await supabase
      .from("collections")
      .select(
        "slug,title,subtitle,summary,kind,estimated_time,sort_order,collection_assets(asset_id,position)",
      )
      .order("sort_order");
    if (error) throw error;
    return (data ?? []).map((row) => ({
      slug: row.slug,
      title: row.title,
      subtitle: row.subtitle,
      summary: row.summary,
      kind: row.kind,
      estimatedTime: row.estimated_time,
      assetIds: [...(row.collection_assets ?? [])]
        .sort((a, b) => a.position - b.position)
        .map((c) => c.asset_id),
    }));
  },
});

/* --------------------------------------------------------- update feeds */

export interface ProductReleaseEntry {
  productSlug: string;
  version: string;
  releasedOn: string;
  notes: string;
}

export interface AssetUpdateEntry {
  assetId: string;
  version: string;
  releasedOn: string;
  changeSummary: string;
  author: string;
}

export const allProductReleasesQuery = queryOptions({
  queryKey: ["product-releases", "all"],
  staleTime: 5 * 60 * 1000,
  queryFn: async (): Promise<ProductReleaseEntry[]> => {
    const { data, error } = await supabase
      .from("product_releases")
      .select("product_slug,version,released_on,notes")
      .order("released_on", { ascending: false })
      .limit(60);
    if (error) throw error;
    return (data ?? []).map((r) => ({
      productSlug: r.product_slug,
      version: r.version,
      releasedOn: r.released_on,
      notes: r.notes,
    }));
  },
});

export const allAssetUpdatesQuery = queryOptions({
  queryKey: ["asset-versions", "all"],
  staleTime: 5 * 60 * 1000,
  queryFn: async (): Promise<AssetUpdateEntry[]> => {
    const { data, error } = await supabase
      .from("asset_versions")
      .select("asset_id,version,released_on,change_summary,author_label")
      .order("released_on", { ascending: false })
      .limit(60);
    if (error) throw error;
    return (data ?? []).map((r) => ({
      assetId: r.asset_id,
      version: r.version,
      releasedOn: r.released_on,
      changeSummary: r.change_summary,
      author: r.author_label,
    }));
  },
});