import { createFileRoute } from "@tanstack/react-router";
import {
  ResendEmailError,
  getEmailFrom,
  isResendConfigured,
  sendResendEmail,
} from "@/lib/email/resend.server";

// ---------------------------------------------------------------------------
// Free Kit delivery webhook
//
// Target of a Supabase Database Webhook on public.newsletter_subscribers
// (INSERT). When a lead is captured with source = "free-kit" (the /free-kit
// page's lead form), this endpoint sends Welcome Email 1 — the Free Kit
// delivery email — via Resend.
//
// Supabase Database Webhooks do NOT sign their payloads (unlike the Auth
// "Send Email" hook, which uses Standard Webhooks signatures). Instead the
// dashboard lets you attach custom HTTP headers, so access is gated by a
// shared secret the dashboard sends on every call:
//
//   Header: x-freekit-webhook-secret: <FREEKIT_WEBHOOK_SECRET>
//
// Env:
//   FREEKIT_WEBHOOK_SECRET — shared secret configured on the DB webhook.
//   RESEND_API_KEY          — sends the email via Resend.
//   EMAIL_FROM              — From header (default in resend.server.ts).
//
// Idempotency: newsletter_subscribers has UNIQUE (email, source), so a
// duplicate signup never produces a second INSERT and never re-fires this
// webhook. Anything that is not a free-kit INSERT is acknowledged with 200
// and ignored, so unrelated rows/events never trigger retries.
// ---------------------------------------------------------------------------

const FREE_KIT_URL = "https://aibusinesshubhq.com/ai-business-quickstart-kit.pdf";
const STORE_URL = "https://aibusinesshubhq.com/store";
const SECRET_HEADER = "x-freekit-webhook-secret";

const EMAIL_SUBJECT = "Your AI Business Hub Free Kit is here 👑";

/** Payload shape POSTed by Supabase Database Webhooks. */
interface DatabaseWebhookPayload {
  type?: string;
  table?: string;
  schema?: string;
  record?: {
    id?: string;
    email?: string;
    source?: string;
    status?: string;
    user_id?: string | null;
    created_at?: string;
  } | null;
  old_record?: unknown;
}

function timingSafeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  let diff = aBytes.length ^ bBytes.length;
  const len = Math.max(aBytes.length, bBytes.length);
  for (let i = 0; i < len; i++) {
    diff |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  }
  return diff === 0;
}

function buildEmailHtml(): string {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#f6f7f9;font-family:Arial,Helvetica,sans-serif;color:#1a1a2e;">
    <div style="max-width:560px;margin:0 auto;padding:32px 24px;">
      <p style="font-size:20px;font-weight:bold;margin:0 0 16px;">AI Business Hub</p>
      <p style="font-size:16px;line-height:1.6;margin:0 0 16px;">Hi,</p>
      <p style="font-size:16px;line-height:1.6;margin:0 0 16px;">
        Welcome to AI Business Hub. Your Free Kit is ready:
      </p>
      <p style="margin:0 0 24px;">
        <a href="${FREE_KIT_URL}" style="display:inline-block;background-color:#c9a227;color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;padding:12px 24px;border-radius:6px;">
          👉 Download your Free Kit
        </a>
      </p>
      <p style="font-size:16px;line-height:1.6;margin:0 0 16px;">
        Start with the <strong>Quickstart Checklist</strong> on page 1. It walks
        you through the first 3 AI systems every business needs — and it takes
        about 10 minutes.
      </p>
      <p style="font-size:16px;line-height:1.6;margin:0 0 24px;">
        Tomorrow I'll show you the exact system our members use to save 10+
        hours a week.
      </p>
      <p style="font-size:16px;line-height:1.6;margin:0 0 4px;">To your growth,</p>
      <p style="font-size:16px;line-height:1.6;margin:0 0 4px;">
        <strong>Olatunde Akindunmade</strong><br />
        Founder, AI Business Hub (E10 LLC)
      </p>
      <p style="font-size:15px;line-height:1.6;font-style:italic;margin:0 0 24px;">
        "The power to create tomorrow is right in our hands."
      </p>
      <p style="font-size:15px;line-height:1.6;margin:0;">
        P.S. Want the full step-by-step instead of the sampler? The
        <strong>Starter System™</strong> is here:
        <a href="${STORE_URL}" style="color:#c9a227;">${STORE_URL}</a>
      </p>
    </div>
  </body>
</html>`;
}

function buildEmailText(): string {
  return [
    "Hi,",
    "",
    "Welcome to AI Business Hub. Your Free Kit is ready:",
    "",
    `Download your Free Kit: ${FREE_KIT_URL}`,
    "",
    "Start with the Quickstart Checklist on page 1. It walks you through the first 3 AI systems every business needs — and it takes about 10 minutes.",
    "",
    "Tomorrow I'll show you the exact system our members use to save 10+ hours a week.",
    "",
    "To your growth,",
    "Olatunde Akindunmade",
    "Founder, AI Business Hub (E10 LLC)",
    '"The power to create tomorrow is right in our hands."',
    "",
    `P.S. Want the full step-by-step instead of the sampler? The Starter System™ is here: ${STORE_URL}`,
  ].join("\n");
}

function ignored(reason: string) {
  return Response.json({ received: true, ignored: reason });
}

export const Route = createFileRoute("/api/public/free-kit/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["FREEKIT_WEBHOOK_SECRET"];
        if (!secret) {
          console.error("[free-kit] FREEKIT_WEBHOOK_SECRET is not configured.");
          return Response.json(
            { error: "Free Kit webhook is not configured on this host." },
            { status: 500 },
          );
        }

        const provided = request.headers.get(SECRET_HEADER) ?? "";
        if (!provided || !timingSafeEqual(provided, secret)) {
          return Response.json({ error: "Invalid webhook secret" }, { status: 401 });
        }

        if (!isResendConfigured()) {
          console.error("[free-kit] RESEND_API_KEY is not configured.");
          return Response.json(
            { error: "Email sending is not configured on this host." },
            { status: 503 },
          );
        }

        let payload: DatabaseWebhookPayload;
        try {
          payload = (await request.json()) as DatabaseWebhookPayload;
        } catch {
          return Response.json({ error: "Invalid JSON in request body" }, { status: 400 });
        }

        if (payload.type !== "INSERT" || payload.table !== "newsletter_subscribers") {
          return ignored("not a newsletter_subscribers INSERT");
        }

        const record = payload.record ?? {};
        if (record.source !== "free-kit") {
          return ignored(`source is "${record.source ?? "unknown"}", not "free-kit"`);
        }

        const email = typeof record.email === "string" ? record.email.trim() : "";
        if (!email || !email.includes("@")) {
          console.error("[free-kit] INSERT without a usable email:", record.id ?? "no id");
          return ignored("record has no usable email");
        }

        try {
          const result = await sendResendEmail({
            to: email,
            from: getEmailFrom(),
            subject: EMAIL_SUBJECT,
            html: buildEmailHtml(),
            text: buildEmailText(),
            tags: [
              { name: "category", value: "welcome" },
              { name: "action", value: "free-kit-delivery" },
            ],
          });
          console.log(`[free-kit] delivery email sent to ${email} (Resend id ${result.id})`);
          return Response.json({ received: true, sent: true, id: result.id });
        } catch (error) {
          console.error("[free-kit] delivery email failed:", error);
          if (error instanceof ResendEmailError && !error.retryable) {
            // Permanent rejection (e.g. malformed address): acknowledge so
            // Supabase does not keep retrying a send that can never succeed.
            return Response.json({ received: true, sent: false, error: error.message });
          }
          return Response.json({ error: "Failed to send email" }, { status: 500 });
        }
      },
    },
  },
});
