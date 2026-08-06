import { ASSET_SELECT, toAsset, type PublicAssetRow } from "@/lib/queries/assets";
import type { Asset } from "@/data/assets";

/**
 * Isomorphic, anonymous read of the public asset catalogue. Used by public
 * routes (loaders run on the server too, where the browser Supabase client is
 * not appropriate). Only the anon-readable metadata columns are requested —
 * premium body content stays behind the entitlement-checked function.
 */
const SUPABASE_URL =
  (import.meta.env['VITE_SUPABASE_URL'] as string | undefined) || process.env['SUPABASE_URL'];
const SUPABASE_KEY =
  (import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'] as string | undefined) ||
  process.env['SUPABASE_PUBLISHABLE_KEY'];

async function restGet(path: string): Promise<unknown[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY) { console.error("[public-assets] missing env", !!SUPABASE_URL, !!SUPABASE_KEY); return []; }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_KEY, accept: "application/json" },
  });
  if (!res.ok) { console.error("[public-assets] rest", res.status, await res.text()); return []; }
  return (await res.json()) as unknown[];
}

export async function fetchPublicAsset(assetId: string): Promise<Asset | null> {
  const rows = await restGet(
    `assets?id=eq.${encodeURIComponent(assetId)}&select=${ASSET_SELECT}&limit=1`,
  );
  const row = rows[0] as PublicAssetRow | undefined;
  return row ? toAsset(row) : null;
}

export async function fetchPublicAssets(assetIds: string[]): Promise<Asset[]> {
  if (assetIds.length === 0) return [];
  const list = assetIds.map((id) => `"${id}"`).join(",");
  const rows = await restGet(
    `assets?id=in.(${encodeURIComponent(list)})&select=${ASSET_SELECT}&limit=12`,
  );
  return (rows as PublicAssetRow[]).map(toAsset);
}
