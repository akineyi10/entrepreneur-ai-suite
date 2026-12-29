import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { type StripeEnv, createStripeClient, getStripeErrorMessage } from "@/lib/stripe.server";
import {
  grantFreeCartItems,
  lookupStripePromotionCode,
  resolveOrCreateCustomer,
} from "@/lib/commerce/stripe-helpers.server";

type CheckoutSessionResult =
  | { clientSecret: string }
  | { error: string }
  | { freeOnly: true; granted: number; message: string };
type PortalResult = { url: string } | { error: string };
type CouponResult =
  | {
      valid: true;
      code: string;
      description: string;
      percentOff: number | null;
      amountOffCents: number | null;
    }
  | { valid: false; reason: string };

export interface AdminPromotionCode {
  id: string;
  code: string;
  active: boolean;
  expired: boolean;
  timesRedeemed: number;
  maxRedemptions: number | null;
  discountLabel: string;
  expiresAt: string | null;
  restrictedToProduct: boolean;
}
type AdminPromotionResult = { codes: AdminPromotionCode[] } | { error: string };

/** Admin-only: list promotion codes straight from Stripe. */
export const listStripePromotionCodes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { environment: StripeEnv }) => data)
  .handler(async ({ data, context }): Promise<AdminPromotionResult> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) return { error: "Forbidden" };

    try {
      const stripe = createStripeClient(data.environment);
      const list = await stripe.promotionCodes.list({ limit: 100, expand: ["data.coupon"] });
      const codes = list.data.map((promo) => {
        const coupon = (promo as unknown as { coupon?: { percent_off?: number | null; amount_off?: number | null; currency?: string | null } }).coupon;
        const expired = Boolean(promo.expires_at && promo.expires_at * 1000 < Date.now());
        return {
          id: promo.id,
          code: promo.code,
          active: promo.active && !expired,
          expired,
          timesRedeemed: promo.times_redeemed ?? 0,
          maxRedemptions: promo.max_redemptions ?? null,
          discountLabel: coupon?.percent_off
            ? `${coupon.percent_off}%`
            : coupon?.amount_off
              ? `${(coupon.amount_off / 100).toFixed(2)} ${(coupon.currency ?? "usd").toUpperCase()}`
              : "—",
          expiresAt: promo.expires_at ? new Date(promo.expires_at * 1000).toISOString() : null,
          restrictedToProduct: Boolean(promo.restrictions?.first_time_transaction),
        };
      });
      return { codes };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });

/** Single-product checkout (Buy Now). */
export const createCheckoutSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    (data: {
      priceId: string;
      productSlug: string;
      returnUrl: string;
      environment: StripeEnv;
      couponCode?: string;
    }) => {
      if (!/^[a-zA-Z0-9_-]+$/.test(data.priceId)) throw new Error("Invalid priceId");
      if (!/^[a-z0-9-]+$/.test(data.productSlug)) throw new Error("Invalid productSlug");
      return data;
    },
  )
  .handler(async ({ data, context }): Promise<CheckoutSessionResult> => {
    try {
      const userId = context.userId;
      const customerEmail =
        typeof context.claims["email"] === "string" ? context.claims["email"] : undefined;
      const stripe = createStripeClient(data.environment);

      // price_id values are real Stripe price IDs (price_...), not lookup keys.
      let stripePrice: Awaited<ReturnType<typeof stripe.prices.retrieve>> | undefined;
      try {
        stripePrice = await stripe.prices.retrieve(data.priceId);
      } catch {
        stripePrice = undefined;
      }
      if (!stripePrice?.id) throw new Error("Price not found");

      const customerId = await resolveOrCreateCustomer(stripe, { email: customerEmail, userId });
      const productId =
        typeof stripePrice.product === "string" ? stripePrice.product : stripePrice.product.id;
      const product = await stripe.products.retrieve(productId);

      const session = await stripe.checkout.sessions.create({
        line_items: [{ price: stripePrice.id, quantity: 1 }],
        mode: "payment",
        ui_mode: "embedded_page",
        return_url: data.returnUrl,
        customer: customerId,
        payment_intent_data: { description: product.name },
        // Stripe-native promotion code field — Stripe validates and applies it.
        allow_promotion_codes: true,
        metadata: {
          userId,
          productSlug: data.productSlug,
          productSlugs: data.productSlug,
          priceId: data.priceId,
        },
      } as never);

      return { clientSecret: session.client_secret ?? "" };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });

/** Multi-item cart checkout. */
export const createCartCheckoutSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { returnUrl: string; environment: StripeEnv; couponCode?: string }) => data)
  .handler(async ({ data, context }): Promise<CheckoutSessionResult> => {
    try {
      const userId = context.userId;
      const customerEmail =
        typeof context.claims["email"] === "string" ? context.claims["email"] : undefined;
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

      const { data: cart } = await supabaseAdmin
        .from("cart_items")
        .select("product_slug,quantity")
        .eq("user_id", userId);
      if (!cart || cart.length === 0) throw new Error("Your cart is empty.");

      const slugs = cart.map((c) => c.product_slug);
      const { data: products } = await supabaseAdmin
        .from("products")
        .select("slug,price_id,access_type")
        .in("slug", slugs);

      const stripe = createStripeClient(data.environment);
      const lineItems: { price: string; quantity: number }[] = [];
      const paidSlugs: string[] = [];
      const freeSlugs: string[] = [];
      const unavailable: string[] = [];

      for (const item of cart) {
        const product = (products ?? []).find((p) => p.slug === item.product_slug);
        if (!product) continue;
        if (product.access_type === "Free" || !product.price_id) {
          if (product.access_type === "Free") freeSlugs.push(product.slug);
          else unavailable.push(product.slug);
          continue;
        }
        // price_id values are real Stripe price IDs (price_...), not lookup keys.
        let price: Awaited<ReturnType<typeof stripe.prices.retrieve>> | undefined;
        try {
          price = await stripe.prices.retrieve(product.price_id);
        } catch {
          price = undefined;
        }
        if (!price?.id) {
          unavailable.push(product.slug);
          continue;
        }
        lineItems.push({ price: price.id, quantity: item.quantity });
        paidSlugs.push(product.slug);
      }

      // Free items never reach Stripe — grant them straight away.
      const grantedFree = await grantFreeCartItems(userId, freeSlugs);

      if (lineItems.length === 0) {
        if (grantedFree > 0) {
          await supabaseAdmin.from("cart_items").delete().eq("user_id", userId).in("product_slug", freeSlugs);
          return {
            freeOnly: true,
            granted: grantedFree,
            message:
              grantedFree === 1
                ? "1 free product was added to your library."
                : `${grantedFree} free products were added to your library.`,
          };
        }
        throw new Error(
          unavailable.length > 0
            ? "Those items are not available for purchase yet. Please contact support."
            : "No payable items in your cart.",
        );
      }

      const customerId = await resolveOrCreateCustomer(stripe, { email: customerEmail, userId });

      const session = await stripe.checkout.sessions.create({
        line_items: lineItems,
        mode: "payment",
        ui_mode: "embedded_page",
        return_url: data.returnUrl,
        customer: customerId,
        payment_intent_data: { description: `AI Business Hub order (${paidSlugs.length} items)` },
        allow_promotion_codes: true,
        metadata: {
          userId,
          productSlugs: paidSlugs.join(","),
          cartCheckout: "true",
        },
      } as never);

      return { clientSecret: session.client_secret ?? "" };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });

/** Membership (subscription) checkout. */
export const createSubscriptionCheckoutSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { planTier: string; returnUrl: string; environment: StripeEnv }) => {
    if (!/^[a-z_]+$/.test(data.planTier)) throw new Error("Invalid plan");
    return data;
  })
  .handler(async ({ data, context }): Promise<CheckoutSessionResult> => {
    try {
      const userId = context.userId;
      const customerEmail =
        typeof context.claims["email"] === "string" ? context.claims["email"] : undefined;
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

      const { data: plan } = await supabaseAdmin
        .from("subscription_plans")
        .select("tier,name,price_id,price_cents")
        .eq("tier", data.planTier)
        .maybeSingle();
      if (!plan?.price_id || plan.price_cents === 0) {
        throw new Error("That plan is not available for checkout.");
      }

      const stripe = createStripeClient(data.environment);
      // price_id values are real Stripe price IDs (price_...), not lookup keys.
      let price: Awaited<ReturnType<typeof stripe.prices.retrieve>> | undefined;
      try {
        price = await stripe.prices.retrieve(plan.price_id);
      } catch {
        price = undefined;
      }
      if (!price?.id) throw new Error("Plan pricing is not configured yet.");

      const customerId = await resolveOrCreateCustomer(stripe, { email: customerEmail, userId });

      const session = await stripe.checkout.sessions.create({
        line_items: [{ price: price.id, quantity: 1 }],
        mode: "subscription",
        ui_mode: "embedded_page",
        return_url: data.returnUrl,
        customer: customerId,
        allow_promotion_codes: true,
        metadata: { userId, planTier: plan.tier },
        subscription_data: { metadata: { userId, planTier: plan.tier } },
      } as never);

      return { clientSecret: session.client_secret ?? "" };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });

/** Stripe billing portal for managing an existing subscription. */
export const createPortalSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { returnUrl?: string; environment: StripeEnv }) => data)
  .handler(async ({ data, context }): Promise<PortalResult> => {
    const { supabase, userId } = context;
    const { data: sub } = await supabase
      .from("subscriptions")
      .select("stripe_customer_id")
      .eq("user_id", userId)
      .eq("environment", data.environment)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!sub?.stripe_customer_id) return { error: "No active membership found." };

    try {
      const stripe = createStripeClient(data.environment);
      const portal = await stripe.billingPortal.sessions.create({
        customer: sub.stripe_customer_id,
        ...(data.returnUrl && { return_url: data.returnUrl }),
      });
      return { url: portal.url };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });

/** Pre-validate a promotion code with Stripe (Stripe is the source of truth). */
export const validateCoupon = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { code: string; environment: StripeEnv }) => {
    if (!data.code || data.code.length > 40) throw new Error("Invalid code");
    return data;
  })
  .handler(async ({ data }): Promise<CouponResult> => {
    try {
      const stripe = createStripeClient(data.environment);
      const check = await lookupStripePromotionCode(stripe, data.code);
      if (!check.valid) return { valid: false, reason: check.reason };
      return {
        valid: true,
        code: check.promotion.code,
        description: check.promotion.label,
        percentOff: check.promotion.percentOff,
        amountOffCents: check.promotion.amountOffCents,
      };
    } catch {
      return { valid: false, reason: "We couldn't check that code just now. Please try again." };
    }
  });
