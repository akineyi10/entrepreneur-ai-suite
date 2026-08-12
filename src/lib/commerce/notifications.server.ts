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

const SITE_NAME = "AI Business Hub";
const FROM = `${SITE_NAME} <noreply@aibusinesshubcom.com>`;
const SENDER_DOMAIN = "notify.aibusinesshubcom.com";
const SITE_URL = "https://www.aibusinesshubcom.com";

async function recipientEmail(userId: string): Promise<string | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.auth.admin.getUserById(userId);
  return data?.user?.email ?? null;
}

type Copy = { subject: string; heading: string; body: string[]; cta?: { label: string; href: string } };

function copyFor(event: CommerceEvent): Copy | null {
  switch (event.type) {
    case "order.paid":
      return {
        subject: `Your ${SITE_NAME} order is ready`,
        heading: "Thanks for your order",
        body: [
          `Order ${event.orderRef} (${event.amountLabel}) is complete.`,
          `Unlocked: ${event.productSlugs.join(", ")}.`,
          "Everything is available in your library right now.",
        ],
        cta: { label: "Open my library", href: `${SITE_URL}/my-library` },
      };
    case "license.issued":
      return {
        subject: `Your ${SITE_NAME} license key`,
        heading: "License issued",
        body: [`Product: ${event.productSlug}`, `License key: ${event.licenseKey}`],
        cta: { label: "View licenses", href: `${SITE_URL}/licenses` },
      };
    case "subscription.started":
      return {
        subject: `Your ${SITE_NAME} membership is active`,
        heading: "Welcome to the hub",
        body: [`Your ${event.planTier} membership is now active.`],
        cta: { label: "Open my dashboard", href: `${SITE_URL}/dashboard` },
      };
    case "subscription.renewal_failed":
      return {
        subject: "Action needed: payment failed",
        heading: "We could not renew your membership",
        body: [`The last payment for your ${event.planTier} membership failed.`, "Update your payment method to keep access."],
        cta: { label: "Manage billing", href: `${SITE_URL}/billing` },
      };
    case "subscription.canceled":
      return {
        subject: "Your membership has been cancelled",
        heading: "Membership cancelled",
        body: [`Your ${event.planTier} membership is now cancelled. Anything you purchased outright stays in your library.`],
        cta: { label: "View library", href: `${SITE_URL}/my-library` },
      };
    case "order.failed":
    default:
      return null;
  }
}

function renderHtml(copy: Copy): string {
  const paragraphs = copy.body
    .map((line) => `<p style="margin:0 0 12px;color:#334155;font-size:15px;line-height:1.6">${line}</p>`)
    .join("");
  const cta = copy.cta
    ? `<p style="margin:24px 0 0"><a href="${copy.cta.href}" style="background:#2563EB;border-radius:10px;color:#fff;display:inline-block;font-size:15px;font-weight:600;padding:12px 20px;text-decoration:none">${copy.cta.label}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#F8FAFC;padding:32px 16px;font-family:Inter,Arial,sans-serif">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:32px">
    <p style="margin:0 0 8px;color:#2563EB;font-size:13px;font-weight:600;letter-spacing:.04em;text-transform:uppercase">${SITE_NAME}</p>
    <h1 style="margin:0 0 16px;color:#0F172A;font-size:22px">${copy.heading}</h1>
    ${paragraphs}${cta}
  </div></body></html>`;
}

/** Sends real transactional email through the Lovable email service. */
const lovableEmailNotifier: CommerceNotifier = {
  id: "lovable-email",
  async notify(event) {
    const copy = copyFor(event);
    if (!copy) {
      console.log(`[commerce-email] ${event.type} (no email)`, JSON.stringify(event));
      return;
    }
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return void logNotifier.notify(event);

    const to = await recipientEmail(event.userId);
    if (!to) return void logNotifier.notify(event);

    const { sendLovableEmail } = await import("@lovable.dev/email-js");
    await sendLovableEmail(
      {
        to,
        from: FROM,
        sender_domain: SENDER_DOMAIN,
        subject: copy.subject,
        html: renderHtml(copy),
        text: [copy.heading, ...copy.body, copy.cta?.href ?? ""].filter(Boolean).join("\n\n"),
        label: event.type,
      },
      { apiKey, sendUrl: process.env["LOVABLE_SEND_URL"] },
    );
  },
};

let activeNotifier: CommerceNotifier = lovableEmailNotifier;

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
