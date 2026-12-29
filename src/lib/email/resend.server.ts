/**
 * Transactional email via Resend (https://resend.com).
 *
 * Replaces the Lovable email service (@lovable.dev/email-js). All senders in
 * the app go through `sendResendEmail` so the provider lives in exactly one
 * place.
 *
 * Server-only. Required env:
 *   RESEND_API_KEY — Resend API key (secret).
 * Optional env:
 *   EMAIL_FROM — default From header for every email
 *                (default: "AI Business Hub <info@aibusinesshubhq.com>").
 *                The domain in this address must be verified in Resend.
 */

export const DEFAULT_EMAIL_FROM = "AI Business Hub <info@aibusinesshubhq.com>";

export function getEmailFrom(): string {
  return process.env["EMAIL_FROM"] || DEFAULT_EMAIL_FROM;
}

export function isResendConfigured(): boolean {
  return Boolean(process.env["RESEND_API_KEY"]);
}

export class ResendEmailError extends Error {
  readonly status: number;
  /** 429 / 5xx from Resend are worth retrying; other 4xx are not. */
  readonly retryable: boolean;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ResendEmailError";
    this.status = status;
    this.retryable = status === 429 || status >= 500;
  }
}

export interface SendResendEmailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
  /** Overrides EMAIL_FROM for this send. */
  from?: string;
  replyTo?: string;
  tags?: { name: string; value: string }[];
}

export interface SendResendEmailResult {
  /** Resend message id. */
  id: string;
}

export async function sendResendEmail(
  input: SendResendEmailInput,
): Promise<SendResendEmailResult> {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) {
    throw new ResendEmailError(500, "RESEND_API_KEY is not configured on this host.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: input.from ?? getEmailFrom(),
      to: [input.to],
      subject: input.subject,
      html: input.html,
      ...(input.text ? { text: input.text } : {}),
      ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      ...(input.tags?.length ? { tags: input.tags } : {}),
    }),
  });

  if (!response.ok) {
    let message = `Resend API error (HTTP ${response.status})`;
    try {
      const body = (await response.json()) as { message?: string; name?: string };
      if (body?.message) message = body.message;
    } catch {
      // Keep the generic message.
    }
    throw new ResendEmailError(response.status, message);
  }

  const body = (await response.json()) as { id?: string };
  return { id: body.id ?? "" };
}
