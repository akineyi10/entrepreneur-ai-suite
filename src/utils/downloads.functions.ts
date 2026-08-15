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

type AssetFileResult =
  | { ok: true; filename: string; content: string }
  | { ok: false; reason: string };

/**
 * Builds a real, downloadable Markdown file from the asset's authored content.
 * Requires a signed-in member; premium body fields are read server-side.
 */
export const buildAssetFile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { assetId: string }) => {
    if (!/^[A-Za-z0-9-]+$/.test(data.assetId)) throw new Error("Invalid assetId");
    return data;
  })
  .handler(async ({ data, context }): Promise<AssetFileResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: asset } = await supabaseAdmin
      .from("assets")
      .select(
        "id,slug,title,subtitle,type,category,version,status,summary,description,purpose,why_it_matters,when_to_use,steps,ai_prompt,example,mistakes",
      )
      .eq("id", data.assetId)
      .maybeSingle();
    if (!asset || asset.status !== "Published") {
      return { ok: false, reason: "That asset is not available for download." };
    }

    const section = (heading: string, body: string | null | undefined) =>
      body && body.trim() ? `## ${heading}\n\n${body.trim()}\n` : "";
    const list = (heading: string, items: string[] | null | undefined, ordered = false) =>
      items && items.length
        ? `## ${heading}\n\n${items
            .map((item, i) => (ordered ? `${i + 1}. ${item}` : `- ${item}`))
            .join("\n")}\n`
        : "";

    const content = [
      `# ${asset.title}`,
      asset.subtitle ? `_${asset.subtitle}_` : "",
      `**Type:** ${asset.type} · **Category:** ${asset.category} · **Version:** ${asset.version}`,
      "",
      section("Summary", asset.summary),
      section("Overview", asset.description),
      section("Purpose", asset.purpose),
      section("Why it matters", asset.why_it_matters),
      section("When to use it", asset.when_to_use),
      list("Steps", asset.steps, true),
      section("AI prompt", asset.ai_prompt ? `\`\`\`\n${asset.ai_prompt}\n\`\`\`` : ""),
      section("Worked example", asset.example),
      list("Common mistakes", asset.mistakes),
      `---\n\nAI Business Hub™ · ${asset.id} · v${asset.version}`,
    ]
      .filter(Boolean)
      .join("\n");

    await supabaseAdmin.from("downloads").upsert(
      {
        user_id: context.userId,
        asset_id: asset.id,
        version: asset.version,
        downloaded_at: new Date().toISOString(),
      },
      { onConflict: "user_id,asset_id" },
    );

    return { ok: true, filename: `${asset.slug || asset.id}.md`, content };
  });

type ProductFileResult =
  | { ok: true; filename: string; content: string; assetCount: number }
  | { ok: false; reason: string };

/**
 * Builds one downloadable Markdown workbook for an owned product: every asset
 * it includes (bundle children too), concatenated in order. Entitlement is
 * verified server-side before any premium body content is read.
 */
export const buildProductFile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { productSlug: string }) => {
    if (!/^[a-z0-9-]+$/.test(data.productSlug)) throw new Error("Invalid productSlug");
    return data;
  })
  .handler(async ({ data, context }): Promise<ProductFileResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const userId = context.userId;

    const { data: entitlement } = await supabaseAdmin
      .from("entitlements")
      .select("product_slug,status")
      .eq("user_id", userId)
      .eq("product_slug", data.productSlug)
      .eq("status", "active")
      .maybeSingle();
    if (!entitlement) return { ok: false, reason: "You do not own this product." };

    const { data: product } = await supabaseAdmin
      .from("products")
      .select("slug,title,summary,version,bundle_product_slugs")
      .eq("slug", data.productSlug)
      .maybeSingle();
    if (!product) return { ok: false, reason: "That product is not in the catalogue." };

    const slugs = [product.slug, ...((product.bundle_product_slugs as string[] | null) ?? [])];
    const { data: links } = await supabaseAdmin
      .from("product_assets")
      .select("asset_id,position")
      .in("product_slug", slugs)
      .order("position");
    const ids = [...new Set((links ?? []).map((l) => l.asset_id as string))];
    if (ids.length === 0) return { ok: false, reason: "No assets are attached to this product yet." };

    const { data: assets } = await supabaseAdmin
      .from("assets")
      .select(
        "id,title,subtitle,type,category,version,status,summary,description,purpose,why_it_matters,when_to_use,steps,ai_prompt,example,mistakes",
      )
      .in("id", ids)
      .eq("status", "Published");
    const rows = (assets ?? []).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    if (rows.length === 0) return { ok: false, reason: "No published assets to download yet." };

    const section = (heading: string, body: string | null | undefined) =>
      body && body.trim() ? `### ${heading}\n\n${body.trim()}\n` : "";
    const list = (heading: string, items: string[] | null | undefined, ordered = false) =>
      items && items.length
        ? `### ${heading}\n\n${items
            .map((item, i) => (ordered ? `${i + 1}. ${item}` : `- ${item}`))
            .join("\n")}\n`
        : "";

    const body = rows
      .map((a) =>
        [
          `## ${a.id} · ${a.title}`,
          a.subtitle ? `_${a.subtitle}_` : "",
          `**Type:** ${a.type} · **Category:** ${a.category} · **Version:** ${a.version}`,
          "",
          section("Summary", a.summary),
          section("Description", a.description),
          section("Purpose", a.purpose),
          section("Why it matters", a.why_it_matters),
          section("When to use it", a.when_to_use),
          list("Steps", a.steps, true),
          section("AI prompt", a.ai_prompt ? `\`\`\`\n${a.ai_prompt}\n\`\`\`` : ""),
          section("Worked example", a.example),
          list("Common mistakes", a.mistakes),
        ]
          .filter(Boolean)
          .join("\n"),
      )
      .join("\n---\n\n");

    const content = [
      `# ${product.title}`,
      product.summary ? `_${product.summary}_` : "",
      `**Version:** ${product.version} · **Assets:** ${rows.length}`,
      "",
      "## Contents",
      "",
      rows.map((a, i) => `${i + 1}. ${a.id} — ${a.title}`).join("\n"),
      "",
      "---",
      "",
      body,
      "",
      `---\n\nAI Business Hub™ · ${product.slug} · v${product.version}`,
    ]
      .filter(Boolean)
      .join("\n");

    const stamp = new Date().toISOString();
    await supabaseAdmin.from("downloads").upsert(
      rows.map((a) => ({
        user_id: userId,
        asset_id: a.id,
        product_slug: product.slug,
        version: product.version,
        downloaded_at: stamp,
      })),
      { onConflict: "user_id,asset_id" },
    );

    return {
      ok: true,
      filename: `${product.slug}-v${product.version}.md`,
      content,
      assetCount: rows.length,
    };
  });
