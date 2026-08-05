import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type AuthorizeResult =
  | { authorized: true; assetId: string; version: string; url: string; expiresAt: string }
  | { authorized: false; reason: string };

/**
 * Authorizes a download server-side: the caller must hold an active
 * entitlement for a product that contains the asset. The browser never
 * decides who may download — it only asks for a short-lived URL.
 */
export const authorizeDownload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { assetId: string; productSlug: string }) => {
    if (!/^[A-Za-z0-9-]+$/.test(data.assetId)) throw new Error("Invalid assetId");
    if (!/^[a-z0-9-]+$/.test(data.productSlug)) throw new Error("Invalid productSlug");
    return data;
  })
  .handler(async ({ data, context }): Promise<AuthorizeResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const userId = context.userId;

    const { data: entitlement } = await supabaseAdmin
      .from("entitlements")
      .select("product_slug,status,acquired_version")
      .eq("user_id", userId)
      .eq("product_slug", data.productSlug)
      .eq("status", "active")
      .maybeSingle();
    if (!entitlement) {
      return { authorized: false, reason: "You do not own this product." };
    }

    const { data: link } = await supabaseAdmin
      .from("product_assets")
      .select("asset_id")
      .eq("product_slug", data.productSlug)
      .eq("asset_id", data.assetId)
      .maybeSingle();
    if (!link) {
      return { authorized: false, reason: "That asset is not part of this product." };
    }

    const { data: product } = await supabaseAdmin
      .from("products")
      .select("version")
      .eq("slug", data.productSlug)
      .maybeSingle();
    const version = (product?.version as string | undefined) ?? entitlement.acquired_version;

    await supabaseAdmin.from("downloads").upsert(
      {
        user_id: userId,
        asset_id: data.assetId,
        product_slug: data.productSlug,
        version,
        downloaded_at: new Date().toISOString(),
      },
      { onConflict: "user_id,asset_id" },
    );

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    return {
      authorized: true,
      assetId: data.assetId,
      version,
      // Storage-backed signed URLs plug in here; the authorization contract
      // above stays identical when a bucket is connected.
      url: `/downloads?product=${data.productSlug}#${data.assetId}`,
      expiresAt,
    };
  });
