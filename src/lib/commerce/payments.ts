/**
 * Provider-agnostic commerce layer.
 *
 * The UI never talks to a payment provider directly — it calls `checkout()` on
 * the active provider. Swapping in Stripe, Lemon Squeezy, Payhip, or anything
 * else means adding a provider object here and registering it; no UI changes.
 */

export type AccessType = "Free" | "Premium";

export interface CheckoutRequest {
  productSlug: string;
  productTitle: string;
  accessType: AccessType;
  priceLabel: string;
}

export interface CheckoutResult {
  /** "granted" = entitlement can be created now, "redirect" = hosted checkout. */
  outcome: "granted" | "redirect";
  provider: string;
  orderRef: string;
  amountLabel: string;
  licenseKey: string;
  redirectUrl?: string;
  message: string;
}

export interface PaymentProvider {
  id: string;
  label: string;
  /** True when real money can move; false for the built-in demo provider. */
  live: boolean;
  checkout(request: CheckoutRequest): Promise<CheckoutResult>;
}

function reference(prefix: string): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${stamp}-${rand}`;
}

export function licenseKeyFor(productSlug: string): string {
  const head = productSlug.slice(0, 3).toUpperCase();
  const body = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${head}-${body.slice(0, 4)}-${body.slice(4, 8)}`;
}

/** Built-in provider: grants access immediately and records a demo order. */
export const demoProvider: PaymentProvider = {
  id: "demo",
  label: "Demo checkout",
  live: false,
  async checkout(request) {
    return {
      outcome: "granted",
      provider: "demo",
      orderRef: reference("AIH"),
      amountLabel: request.accessType === "Free" ? "Free" : request.priceLabel,
      licenseKey: licenseKeyFor(request.productSlug),
      message:
        request.accessType === "Free"
          ? `${request.productTitle} added to your library.`
          : `${request.productTitle} unlocked. Demo checkout — no payment was taken.`,
    };
  },
};

const providers = new Map<string, PaymentProvider>([[demoProvider.id, demoProvider]]);

/** Register a real provider (Stripe, Lemon Squeezy, Payhip, …) at boot. */
export function registerPaymentProvider(provider: PaymentProvider) {
  providers.set(provider.id, provider);
}

export function listPaymentProviders(): PaymentProvider[] {
  return [...providers.values()];
}

/**
 * The active provider. Set VITE_PAYMENT_PROVIDER once a real provider is
 * registered; otherwise the demo provider is used.
 */
export function activePaymentProvider(): PaymentProvider {
  const id = import.meta.env["VITE_PAYMENT_PROVIDER"] as string | undefined;
  return (id && providers.get(id)) || demoProvider;
}

export function checkout(request: CheckoutRequest): Promise<CheckoutResult> {
  return activePaymentProvider().checkout(request);
}