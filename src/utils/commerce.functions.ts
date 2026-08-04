import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type ClaimResult = { granted: boolean; orderRef: string; licenseKey: string; message: string };

/**
 * Grants an entitlement for a FREE product only. Entitlements/orders are not
 * writable from the browser: the caller is verified here and the product's
 * access type is checked server-side before anything is recorded.
 */
export const claimFreeProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { productSlug: string }) => {
    if (!/^[a-z0-9-]+$/.test(data.productSlug)) throw new Error("Invalid productSlug");
    return data;
  })
  .handler(async ({ data, context }): Promise<ClaimResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const userId = context.userId;

    const { data: product, error: productError } = await supabaseAdmin
      .from("products")
      .select("slug,title,version,access_type,price_label")
      .eq("slug", data.productSlug)
      .maybeSingle();
    if (productError) throw new Error("Could not load that product.");
    if (!product) throw new Error("That product is not in the catalogue.");
    if (product.access_type !== "Free") {
      throw new Error("This product requires a purchase. Please complete checkout.");
    }

    const { data: existing } = await supabaseAdmin
      .from("entitlements")
      .select("product_slug")
      .eq("user_id", userId)
      .eq("product_slug", product.slug)
      .maybeSingle();

    const stamp = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    const orderRef = `AIH-${stamp}-${rand}`;
    const body = Math.random().toString(36).slice(2, 10).toUpperCase();
    const licenseKey = `${product.slug.slice(0, 3).toUpperCase()}-${body.slice(0, 4)}-${body.slice(4, 8)}`;

    if (existing) {
      return {
        granted: false,
        orderRef,
        licenseKey,
        message: `${product.title} is already in your library.`,
      };
    }

    const { error: entError } = await supabaseAdmin.from("entitlements").upsert(
      {
        user_id: userId,
        product_slug: product.slug,
        source: "free",
        status: "active",
        acquired_version: product.version,
      },
      { onConflict: "user_id,product_slug" },
    );
    if (entError) throw new Error("Could not add that product to your library.");

    const { error: orderError } = await supabaseAdmin.from("orders").insert({
      user_id: userId,
      product_slug: product.slug,
      order_ref: orderRef,
      amount_label: "Free",
      status: "complimentary",
      provider: "free",
      license_key: licenseKey,
    });
    if (orderError) throw new Error("Could not record that claim.");

    return {
      granted: true,
      orderRef,
      licenseKey,
      message: `${product.title} added to your library.`,
    };
  });
