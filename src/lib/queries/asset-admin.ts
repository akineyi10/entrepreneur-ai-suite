import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { AssetDifficulty, AssetStatus, AssetType } from "@/data/assets";

/** Writable shape of an asset record used by the Asset Manager and bulk import. */
export interface AssetWrite {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  type: AssetType;
  category: string;
  version: string;
  status: AssetStatus;
  tags: string[];
  summary: string;
  description?: string;
  purpose: string;
  why_it_matters: string;
  when_to_use: string;
  steps: string[];
  ai_prompt: string;
  example: string;
  mistakes: string[];
  related: string[];
  difficulty: AssetDifficulty;
  estimated_minutes: number;
  featured: boolean;
  download_url: string | null;
  sort_order: number;
  collection_slug?: string | null;
  thumbnail_url?: string | null;
  hero_image_url?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  visibility?: string;
}

function useInvalidateAssets() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ["assets"] });
    void queryClient.invalidateQueries({ queryKey: ["asset"] });
    void queryClient.invalidateQueries({ queryKey: ["collections"] });
  };
}

/** Create or update one asset (admin only — enforced by RLS). */
export function useUpsertAsset() {
  const invalidate = useInvalidateAssets();
  return useMutation({
    mutationFn: async (rows: AssetWrite | AssetWrite[]) => {
      const list = Array.isArray(rows) ? rows : [rows];
      const { error } = await supabase.from("assets").upsert(list, { onConflict: "id" });
      if (error) throw error;
      return list.length;
    },
    onSuccess: invalidate,
  });
}

export function useSetAssetStatus() {
  const invalidate = useInvalidateAssets();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: AssetStatus }) => {
      const patch: { status: AssetStatus; published_at?: string } = { status };
      if (status === "Published") patch.published_at = new Date().toISOString();
      const { error } = await supabase.from("assets").update(patch).eq("id", id);
      if (error) throw error;
      return status;
    },
    onSuccess: invalidate,
  });
}

/** Assign the author and reviewer that own an asset in the publishing workflow. */
export function useSetAssetOwnership() {
  const invalidate = useInvalidateAssets();
  return useMutation({
    mutationFn: async ({
      id,
      author,
      reviewer,
    }: {
      id: string;
      author?: string;
      reviewer?: string | null;
    }) => {
      const patch: { author_label?: string; reviewer_label?: string | null } = {};
      if (author !== undefined) patch.author_label = author;
      if (reviewer !== undefined) patch.reviewer_label = reviewer;
      const { error } = await supabase.from("assets").update(patch).eq("id", id);
      if (error) throw error;
      return id;
    },
    onSuccess: invalidate,
  });
}

/** Append a version-history entry for an asset (admin only — enforced by RLS). */
export function useRecordAssetVersion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (entry: {
      assetId: string;
      version: string;
      changeSummary: string;
      author: string;
    }) => {
      const { error } = await supabase.from("asset_versions").insert({
        asset_id: entry.assetId,
        version: entry.version,
        released_on: new Date().toISOString().slice(0, 10),
        change_summary: entry.changeSummary,
        author_label: entry.author,
      });
      if (error) throw error;
      const { error: bumpError } = await supabase
        .from("assets")
        .update({ version: entry.version })
        .eq("id", entry.assetId);
      if (bumpError) throw bumpError;
      return entry.version;
    },
    onSuccess: (_v, entry) => {
      void queryClient.invalidateQueries({ queryKey: ["assets"] });
      void queryClient.invalidateQueries({ queryKey: ["asset", entry.assetId] });
      void queryClient.invalidateQueries({ queryKey: ["asset-versions", entry.assetId] });
      void queryClient.invalidateQueries({ queryKey: ["publishing-activity"] });
    },
  });
}

export function useSetAssetFeatured() {
  const invalidate = useInvalidateAssets();
  return useMutation({
    mutationFn: async ({ id, featured }: { id: string; featured: boolean }) => {
      const { error } = await supabase.from("assets").update({ featured }).eq("id", id);
      if (error) throw error;
      return featured;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteAsset() {
  const invalidate = useInvalidateAssets();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("assets").delete().eq("id", id);
      if (error) throw error;
      return id;
    },
    onSuccess: invalidate,
  });
}

/** Bulk publish / archive / draft a set of assets (admin only — enforced by RLS). */
export function useBulkSetStatus() {
  const invalidate = useInvalidateAssets();
  return useMutation({
    mutationFn: async ({ ids, status }: { ids: string[]; status: AssetStatus }) => {
      if (ids.length === 0) return 0;
      const patch: { status: AssetStatus; published_at?: string } = { status };
      if (status === "Published") patch.published_at = new Date().toISOString();
      const { error } = await supabase.from("assets").update(patch).in("id", ids);
      if (error) throw error;
      return ids.length;
    },
    onSuccess: invalidate,
  });
}

/** Bulk delete assets (admin only — enforced by RLS). */
export function useBulkDeleteAssets() {
  const invalidate = useInvalidateAssets();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      if (ids.length === 0) return 0;
      const { error } = await supabase.from("assets").delete().in("id", ids);
      if (error) throw error;
      return ids.length;
    },
    onSuccess: invalidate,
  });
}