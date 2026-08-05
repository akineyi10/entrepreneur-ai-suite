/**
 * Provider-agnostic transactional email hooks.
 *
 * Commerce code calls these events; the active notifier decides what to do.
 * The default notifier logs only, so no provider is required to run the
 * platform. Register a real sender (Resend, Postmark, the Lovable email
 * scaffold) by calling `registerCommerceNotifier` at server boot.
 */

export type CommerceEvent =
  | { type: "order.paid"; userId: string; productSlugs: string[]; orderRef: string; amountLabel: string }
  | { type: "order.failed"; userId: string; reason: string }
  | { type: "license.issued"; userId: string; productSlug: string; licenseKey: string }
  | { type: "subscription.started"; userId: string; planTier: string }
  | { type: "subscription.renewal_failed"; userId: string; planTier: string }
  | { type: "subscription.canceled"; userId: string; planTier: string };

export interface CommerceNotifier {
  id: string;
  notify(event: CommerceEvent): Promise<void>;
}

const logNotifier: CommerceNotifier = {
  id: "log",
  async notify(event) {
    console.log(`[commerce-email] ${event.type}`, JSON.stringify(event));
  },
};

let activeNotifier: CommerceNotifier = logNotifier;

export function registerCommerceNotifier(notifier: CommerceNotifier) {
  activeNotifier = notifier;
}

export async function emitCommerceEvent(event: CommerceEvent): Promise<void> {
  try {
    await activeNotifier.notify(event);
  } catch (error) {
    // Notifications must never block fulfilment.
    console.error("[commerce-email] notifier failed", error);
  }
}
