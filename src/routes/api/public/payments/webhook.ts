import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { type StripeEnv, createStripeClient, verifyWebhook } from "@/lib/stripe.server";
import { emitCommerceEvent } from "@/lib/commerce/notifications.server";

let _supabase: ReturnType<typeof createClient> | null = null;
function getSupabase() {
  if (!_supabase) {
    _supabase = createClient(
      process.env["SUPABASE_URL"]!,
      process.env["SUPABASE_SERVICE_ROLE_KEY"]!,
    );
  }
  return _supabase;
}

function licenseKeyFor(slug: string): string {
  const head = slug.slice(0, 3).toUpperCase();
  const body = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${head}-${body.slice(0, 4)}-${body.slice(4, 8)}`;
}

function slugsFrom(session: any): string[] {
  const many = session.metadata?.productSlugs as string | undefined;
  const one = session.metadata?.productSlug as string | undefined;
  const list = (many ?? one ?? "")
    .split(",")
    .map((s: string) => s.trim())
    .filter(Boolean);
  return [...new Set(list)] as string[];
}

/** Expands bundles into the products they contain. */
async function expandBundles(db: ReturnType<typeof getSupabase>, slugs: string[]) {
  const { data } = await db
    .from("products")
    .select("slug,version,price_label,product_type,bundle_product_slugs")
    .in("slug", slugs);
  const rows = (data ?? []) as any[];
  const expanded = new Set<string>(slugs);
  for (const row of rows) {
    for (const child of (row.bundle_product_slugs as string[] | null) ?? []) expanded.add(child);
  }
  const all = [...expanded];
  const { data: allRows } = await db
    .from("products")
    .select("slug,version,price_label")
    .in("slug", all);
  return (allRows ?? []) as any[];
}

/** Resolves the promotion code + discount Stripe actually applied to a session. */
async function promotionFor(session: any, env: StripeEnv) {
  const discountCents = session.total_details?.amount_discount ?? 0;
  const subtotalCents = session.amount_subtotal ?? session.amount_total ?? 0;
  let promotionCode: string | null = null;
  try {
    const stripe = createStripeClient(env);
    const full = await stripe.checkout.sessions.retrieve(session.id, {
      expand: ["total_details.breakdown.discounts.discount.promotion_code"],
    });
    const entry = (full as any).total_details?.breakdown?.discounts?.[0]?.discount;
    const promo = entry?.promotion_code;
    promotionCode =
      (typeof promo === "object" && promo?.code) ||
      (typeof promo === "string" ? promo : null) ||
      null;
  } catch (e) {
    console.error("Could not resolve promotion code for session", session.id, e);
  }
  const discountPercent =
    subtotalCents > 0 && discountCents > 0
      ? Math.round((discountCents / subtotalCents) * 10000) / 100
      : null;
  return { promotionCode, discountCents, subtotalCents, discountPercent };
}

async function fulfill(session: any, env: StripeEnv) {
  const userId = session.metadata?.userId as string | undefined;
  const slugs = slugsFrom(session);
  if (!userId || slugs.length === 0) {
    console.error("Checkout session missing userId/product metadata", session.id);
    return;
  }

  const db = getSupabase();

  // Idempotency: one order row per checkout session.
  const { data: existing } = await db
    .from("orders")
    .select("id")
    .eq("checkout_session_id", session.id)
    .limit(1);
  if (existing && existing.length > 0) return;

  const products = await expandBundles(db, slugs);
  const amountTotal = session.amount_total ?? 0;
  const currency = (session.currency ?? "usd") as string;
  const amountLabel =
    amountTotal > 0 ? `${currency.toUpperCase()} ${(amountTotal / 100).toFixed(2)}` : "Free";
  const orderRef = String(session.id).slice(-12).toUpperCase();
  const promotion = await promotionFor(session, env);

  for (const product of products) {
    await (db.from("entitlements") as any).upsert(
      {
        user_id: userId,
        product_slug: product.slug,
        source: "stripe",
        status: "active",
        acquired_version: (product.version as string | undefined) ?? "1.0",
      },
      { onConflict: "user_id,product_slug" },
    );

    const licenseKey = licenseKeyFor(product.slug);

    const { data: order } = await (db.from("orders") as any)
      .insert({
        user_id: userId,
        product_slug: product.slug,
        order_ref: orderRef,
        amount_label: amountLabel,
        status: "paid",
        provider: "stripe",
        license_key: licenseKey,
        checkout_session_id: session.id,
        payment_intent_id:
          typeof session.payment_intent === "string" ? session.payment_intent : null,
        amount_cents: amountTotal,
        currency,
        environment: env,
        promotion_code: promotion.promotionCode,
        discount_cents: promotion.discountCents,
        discount_percent: promotion.discountPercent,
        subtotal_cents: promotion.subtotalCents,
      })
      .select("id")
      .maybeSingle();

    await (db.from("licenses") as any).insert({
      user_id: userId,
      product_slug: product.slug,
      license_key: licenseKey,
      order_id: order?.id ?? null,
      license_type: "personal",
      seats: 1,
      status: "active",
    });

    await emitCommerceEvent({
      type: "license.issued",
      userId,
      productSlug: product.slug,
      licenseKey,
    });
  }

  // Coupon redemption bookkeeping.
  const promotionId = session.metadata?.promotionId as string | undefined;
  if (promotionId) {
    await (db.from("promotion_redemptions") as any).insert({
      promotion_id: promotionId,
      user_id: userId,
    });
    const { data: promo } = await db
      .from("promotions")
      .select("redemption_count")
      .eq("id", promotionId)
      .maybeSingle();
    if (promo) {
      await (db.from("promotions") as any)
        .update({ redemption_count: ((promo["redemption_count"] as number) ?? 0) + 1 })
        .eq("id", promotionId);
    }
  }

  // Empty the cart once the order is recorded.
  if (session.metadata?.cartCheckout === "true") {
    await db.from("cart_items").delete().eq("user_id", userId);
  }

  await emitCommerceEvent({
    type: "order.paid",
    userId,
    productSlugs: products.map((p) => p.slug as string),
    orderRef,
    amountLabel,
  });
}

async function upsertSubscription(subscription: any, env: StripeEnv) {
  const userId = subscription.metadata?.userId as string | undefined;
  if (!userId) {
    console.error("Subscription without userId metadata", subscription.id);
    return;
  }
  const item = subscription.items?.data?.[0];
  const priceId = item?.price?.lookup_key ?? item?.price?.id ?? "";
  const planTier = (subscription.metadata?.planTier as string | undefined) ?? "starter";
  const periodStart = item?.current_period_start ?? subscription.current_period_start;
  const periodEnd = item?.current_period_end ?? subscription.current_period_end;

  await (getSupabase().from("subscriptions") as any).upsert(
    {
      user_id: userId,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: subscription.customer,
      plan_tier: planTier,
      price_id: priceId,
      product_id: typeof item?.price?.product === "string" ? item.price.product : null,
      status: subscription.status,
      current_period_start: periodStart ? new Date(periodStart * 1000).toISOString() : null,
      current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      cancel_at_period_end: subscription.cancel_at_period_end ?? false,
      environment: env,
    },
    { onConflict: "stripe_subscription_id" },
  );

  return { userId, planTier };
}

async function handleWebhook(req: Request, env: StripeEnv) {
  const event = await verifyWebhook(req, env);
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.mode === "subscription") break; // handled by subscription events
      if (session.payment_status !== "unpaid") await fulfill(session, env);
      break;
    }
    case "checkout.session.async_payment_succeeded":
      await fulfill(event.data.object, env);
      break;
    case "checkout.session.async_payment_failed": {
      const userId = event.data.object?.metadata?.userId;
      if (userId) {
        await emitCommerceEvent({
          type: "order.failed",
          userId,
          reason: "The payment did not clear.",
        });
      }
      break;
    }
    case "customer.subscription.created": {
      const result = await upsertSubscription(event.data.object, env);
      if (result) {
        await emitCommerceEvent({
          type: "subscription.started",
          userId: result.userId,
          planTier: result.planTier,
        });
      }
      break;
    }
    case "customer.subscription.updated":
      await upsertSubscription(event.data.object, env);
      break;
    case "customer.subscription.deleted": {
      const subscription = event.data.object;
      await (getSupabase().from("subscriptions") as any)
        .update({ status: "canceled" })
        .eq("stripe_subscription_id", subscription.id)
        .eq("environment", env);
      const userId = subscription.metadata?.userId;
      if (userId) {
        await emitCommerceEvent({
          type: "subscription.canceled",
          userId,
          planTier: subscription.metadata?.planTier ?? "starter",
        });
      }
      break;
    }
    case "invoice.payment_failed": {
      const invoice = event.data.object;
      const userId = invoice.subscription_details?.metadata?.userId;
      if (userId) {
        await emitCommerceEvent({
          type: "subscription.renewal_failed",
          userId,
          planTier: invoice.subscription_details?.metadata?.planTier ?? "starter",
        });
      }
      break;
    }
    default:
      console.log("Unhandled event:", event.type);
  }
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") {
          console.error("Webhook received with invalid env:", rawEnv);
          return Response.json({ received: true, ignored: "invalid env" });
        }
        try {
          await handleWebhook(request, rawEnv);
          return Response.json({ received: true });
        } catch (e) {
          console.error("Webhook error:", e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
