import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";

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

async function fulfill(session: any, env: StripeEnv) {
  const userId = session.metadata?.userId;
  const productSlug = session.metadata?.productSlug;
  if (!userId || !productSlug) {
    console.error("Checkout session missing userId/productSlug metadata", session.id);
    return;
  }

  const db = getSupabase();

  // Idempotency: one order row per checkout session.
  const { data: existing } = await db
    .from("orders")
    .select("id")
    .eq("checkout_session_id", session.id)
    .maybeSingle();
  if (existing) return;

  const { data: product } = await db
    .from("products")
    .select("version,price_label")
    .eq("slug", productSlug)
    .maybeSingle();

  await (db.from("entitlements") as any).upsert(
    {
      user_id: userId,
      product_slug: productSlug,
      source: "stripe",
      status: "active",
      acquired_version: (product?.["version"] as string | undefined) ?? "1.0",
    },
    { onConflict: "user_id,product_slug" },
  );

  const amountTotal = session.amount_total ?? 0;
  const currency = (session.currency ?? "usd") as string;

  await (db.from("orders") as any).insert({
    user_id: userId,
    product_slug: productSlug,
    order_ref: session.id.slice(-12).toUpperCase(),
    amount_label:
      amountTotal > 0
        ? `${currency.toUpperCase()} ${(amountTotal / 100).toFixed(2)}`
        : ((product?.["price_label"] as string | undefined) ?? "Free"),
    status: "paid",
    provider: "stripe",
    license_key: licenseKeyFor(productSlug),
    checkout_session_id: session.id,
    payment_intent_id:
      typeof session.payment_intent === "string" ? session.payment_intent : null,
    amount_cents: amountTotal,
    currency,
    environment: env,
  });
}

async function handleWebhook(req: Request, env: StripeEnv) {
  const event = await verifyWebhook(req, env);
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.payment_status !== "unpaid") await fulfill(session, env);
      break;
    }
    case "checkout.session.async_payment_succeeded":
      await fulfill(event.data.object, env);
      break;
    case "checkout.session.async_payment_failed":
      console.log("Async payment failed for session", event.data.object?.id);
      break;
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
