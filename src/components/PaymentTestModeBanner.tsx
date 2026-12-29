// Keep in sync with src/lib/stripe.ts: prefer the direct-Stripe name,
// fall back to the legacy Lovable env var during migration.
const clientToken =
  (import.meta.env["VITE_STRIPE_PUBLISHABLE_KEY"] as string | undefined) ??
  (import.meta.env["VITE_PAYMENTS_CLIENT_TOKEN"] as string | undefined);

export function PaymentTestModeBanner() {
  if (!clientToken) {
    return (
      <div className="w-full border-b border-destructive/30 bg-destructive/10 px-4 py-2 text-center text-sm text-destructive">
        Production checkout is not configured yet. Complete go-live to accept real payments.
      </div>
    );
  }
  if (clientToken.startsWith("pk_test_")) {
    return (
      <div className="w-full border-b border-warning/40 bg-warning/10 px-4 py-2 text-center text-sm text-warning-foreground">
        All payments made in the preview are in test mode.{" "}
        <a
          href="https://docs.stripe.com/testing"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium underline"
        >
          Read more
        </a>
      </div>
    );
  }
  return null;
}
