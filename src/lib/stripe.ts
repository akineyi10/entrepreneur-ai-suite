import { loadStripe, type Stripe } from "@stripe/stripe-js";

type StripeEnv = "sandbox" | "live";

// Direct Stripe publishable key (pk_test_… / pk_live_…). The legacy
// Lovable name VITE_PAYMENTS_CLIENT_TOKEN is still honoured as a fallback
// so existing .env files keep working during the migration.
const clientToken =
  (import.meta.env["VITE_STRIPE_PUBLISHABLE_KEY"] as string | undefined) ??
  (import.meta.env["VITE_PAYMENTS_CLIENT_TOKEN"] as string | undefined);

function paymentsEnvironment(): StripeEnv {
  if (clientToken?.startsWith("pk_test_")) return "sandbox";
  if (clientToken?.startsWith("pk_live_")) return "live";
  throw new Error(
    "Payments are not configured for this build. Complete go-live in your project settings to enable production checkout.",
  );
}

let stripePromise: Promise<Stripe | null> | null = null;

export function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    paymentsEnvironment();
    stripePromise = loadStripe(clientToken as string);
  }
  return stripePromise;
}

export function getStripeEnvironment(): StripeEnv {
  return paymentsEnvironment();
}

export function paymentsConfigured(): boolean {
  return Boolean(clientToken?.startsWith("pk_test_") || clientToken?.startsWith("pk_live_"));
}
