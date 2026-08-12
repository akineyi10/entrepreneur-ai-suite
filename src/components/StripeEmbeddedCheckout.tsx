import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import {
  createCartCheckoutSession,
  createCheckoutSession,
  createSubscriptionCheckoutSession,
} from "@/utils/payments.functions";

export type CheckoutIntent =
  | { mode: "product"; priceId: string; productSlug: string; couponCode?: string | undefined }
  | { mode: "cart"; couponCode?: string | undefined }
  | { mode: "subscription"; planTier: string };

export function StripeEmbeddedCheckout({
  intent,
  returnUrl,
}: {
  intent: CheckoutIntent;
  returnUrl?: string | undefined;
}) {
  const fetchClientSecret = async (): Promise<string> => {
    const environment = getStripeEnvironment();
    const target = returnUrl || window.location.href;

    const result =
      intent.mode === "product"
        ? await createCheckoutSession({
            data: {
              priceId: intent.priceId,
              productSlug: intent.productSlug,
              returnUrl: target,
              environment,
              ...(intent.couponCode ? { couponCode: intent.couponCode } : {}),
            },
          })
        : intent.mode === "cart"
          ? await createCartCheckoutSession({
              data: {
                returnUrl: target,
                environment,
                ...(intent.couponCode ? { couponCode: intent.couponCode } : {}),
              },
            })
          : await createSubscriptionCheckoutSession({
              data: { planTier: intent.planTier, returnUrl: target, environment },
            });

    if ("error" in result) throw new Error(result.error);
    if ("freeOnly" in result) {
      // Nothing payable left: the free items were fulfilled server-side.
      window.location.href = "/my-library";
      throw new Error(result.message);
    }
    if (!result.clientSecret) throw new Error("Checkout could not be started.");
    return result.clientSecret;
  };

  return (
    <div id="checkout" className="rounded-2xl border border-border bg-background p-4 shadow-soft">
      <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret }}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
