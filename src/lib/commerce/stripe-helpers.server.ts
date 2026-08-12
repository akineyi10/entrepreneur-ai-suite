import type Stripe from "stripe";

export interface StripePromotionInfo {
  code: string;
  promotionCodeId: string;
  percentOff: number | null;
  amountOffCents: number | null;
  currency: string | null;
  label: string;
}

export type StripePromotionLookup =
  | { valid: true; promotion: StripePromotionInfo }
  | { valid: false; reason: string };

/**
 * Validates a promotion code with Stripe — Stripe stays the single source of
 * truth. Returns friendly copy only; raw Stripe errors never reach the client.
 */
export async function lookupStripePromotionCode(
  stripe: Stripe,
  rawCode: string,
): Promise<StripePromotionLookup> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { valid: false, reason: "Enter a promotion code to continue." };

  let list;
  try {
    list = await stripe.promotionCodes.list({ code, limit: 1 });
  } catch {
    return { valid: false, reason: "We couldn't check that code just now. Please try again." };
  }

  const promo = list.data[0] as (Stripe.PromotionCode & {
    promotion?: { coupon?: string | Stripe.Coupon };
  }) | undefined;
  if (!promo) return { valid: false, reason: "That promotion code isn't recognised." };
  if (!promo.active) return { valid: false, reason: "That promotion code is no longer active." };
  if (promo.expires_at && promo.expires_at * 1000 < Date.now()) {
    return { valid: false, reason: "That promotion code has expired." };
  }
  if (promo.max_redemptions && promo.times_redeemed >= promo.max_redemptions) {
    return { valid: false, reason: "That promotion code has reached its redemption limit." };
  }

  const couponRef =
    promo.promotion?.coupon ?? (promo as unknown as { coupon?: string | Stripe.Coupon }).coupon;
  let coupon: Stripe.Coupon | null = null;
  try {
    coupon =
      typeof couponRef === "string" ? await stripe.coupons.retrieve(couponRef) : couponRef ?? null;
  } catch {
    coupon = null;
  }
  if (coupon && coupon.valid === false) {
    return { valid: false, reason: "That promotion is no longer available." };
  }

  const percentOff = coupon?.percent_off ?? null;
  const amountOffCents = coupon?.amount_off ?? null;
  const label = percentOff
    ? `${percentOff}% off your order`
    : amountOffCents
      ? `${(amountOffCents / 100).toFixed(2)} ${(coupon?.currency ?? "usd").toUpperCase()} off your order`
      : "Discount applied at payment";

  return {
    valid: true,
    promotion: {
      code: promo.code,
      promotionCodeId: promo.id,
      percentOff,
      amountOffCents,
      currency: coupon?.currency ?? null,
      label,
    },
  };
}

/**
 * Resolve (or create) the Stripe Customer for a signed-in user, always
 * stamping metadata.userId so later lookups by user are searchable.
 */
export async function resolveOrCreateCustomer(
  stripe: Stripe,
  options: { email?: string | undefined; userId?: string | undefined },
): Promise<string> {
  if (options.userId && !/^[a-zA-Z0-9_-]+$/.test(options.userId)) {
    throw new Error("Invalid userId");
  }
  if (options.userId) {
    const found = await stripe.customers.search({
      query: `metadata['userId']:'${options.userId}'`,
      limit: 1,
    });
    if (found.data.length && found.data[0]) return found.data[0].id;
  }
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    const customer = existing.data[0];
    if (customer) {
      if (options.userId && customer.metadata?.["userId"] !== options.userId) {
        await stripe.customers.update(customer.id, {
          metadata: { ...customer.metadata, userId: options.userId },
        });
      }
      return customer.id;
    }
  }
  const created = await stripe.customers.create({
    ...(options.email && { email: options.email }),
    ...(options.userId && { metadata: { userId: options.userId } }),
  });
  return created.id;
}

export interface PromotionRecord {
  id: string;
  code: string;
  description: string;
  discount_type: string;
  discount_value: number;
  product_slug: string | null;
}

export interface CouponCheck {
  valid: boolean;
  reason?: string;
  promotion?: PromotionRecord;
}

/** Validates a coupon code against the promotions table (server-side only). */
export async function checkPromotionCode(code: string): Promise<CouponCheck> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("promotions")
    .select(
      "id,code,description,discount_type,discount_value,product_slug,active,starts_at,expires_at,max_redemptions,redemption_count",
    )
    .eq("code", code.trim().toUpperCase())
    .maybeSingle();

  if (error) return { valid: false, reason: "Could not check that code." };
  if (!data || !data.active) return { valid: false, reason: "That code is not valid." };

  const now = Date.now();
  if (data.starts_at && new Date(data.starts_at).getTime() > now) {
    return { valid: false, reason: "That code is not active yet." };
  }
  if (data.expires_at && new Date(data.expires_at).getTime() < now) {
    return { valid: false, reason: "That code has expired." };
  }
  if (data.max_redemptions !== null && data.redemption_count >= data.max_redemptions) {
    return { valid: false, reason: "That code has reached its redemption limit." };
  }

  return {
    valid: true,
    promotion: {
      id: data.id,
      code: data.code,
      description: data.description,
      discount_type: data.discount_type,
      discount_value: data.discount_value,
      product_slug: data.product_slug,
    },
  };
}

/** Creates a one-off Stripe coupon mirroring an internal promotion. */
export async function stripeCouponFor(
  stripe: Stripe,
  promotion: PromotionRecord,
  currency: string,
): Promise<string> {
  const coupon = await stripe.coupons.create({
    name: promotion.code,
    duration: "once",
    ...(promotion.discount_type === "percent"
      ? { percent_off: promotion.discount_value }
      : { amount_off: Math.round(promotion.discount_value), currency }),
  });
  return coupon.id;
}

/**
 * Grants entitlements for the Free products sitting in a cart. Free items never
 * reach Stripe, so checkout used to silently drop them.
 */
export async function grantFreeCartItems(userId: string, slugs: string[]): Promise<number> {
  if (slugs.length === 0) return 0;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: products } = await supabaseAdmin
    .from("products")
    .select("slug,title,version,access_type")
    .in("slug", slugs)
    .eq("access_type", "Free");
  if (!products || products.length === 0) return 0;

  const { data: owned } = await supabaseAdmin
    .from("entitlements")
    .select("product_slug")
    .eq("user_id", userId)
    .in("product_slug", products.map((p) => p.slug));
  const ownedSlugs = new Set((owned ?? []).map((e) => e.product_slug));

  let granted = 0;
  for (const product of products) {
    if (ownedSlugs.has(product.slug)) continue;
    const { error } = await supabaseAdmin.from("entitlements").upsert(
      {
        user_id: userId,
        product_slug: product.slug,
        source: "free",
        status: "active",
        acquired_version: product.version,
      },
      { onConflict: "user_id,product_slug" },
    );
    if (error) continue;

    const stamp = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    const body = Math.random().toString(36).slice(2, 10).toUpperCase();
    await supabaseAdmin.from("orders").insert({
      user_id: userId,
      product_slug: product.slug,
      order_ref: `AIH-${stamp}-${rand}`,
      amount_label: "Free",
      status: "complimentary",
      provider: "free",
      license_key: `${product.slug.slice(0, 3).toUpperCase()}-${body.slice(0, 4)}-${body.slice(4, 8)}`,
    });
    granted += 1;
  }
  return granted;
}
