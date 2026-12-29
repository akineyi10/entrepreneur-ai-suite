import * as React from 'react'
import { render } from '@react-email/render'
import { createFileRoute } from '@tanstack/react-router'
import { SignupEmail } from '@/lib/email-templates/signup'
import { InviteEmail } from '@/lib/email-templates/invite'
import { MagicLinkEmail } from '@/lib/email-templates/magic-link'
import { RecoveryEmail } from '@/lib/email-templates/recovery'
import { EmailChangeEmail } from '@/lib/email-templates/email-change'
import { ReauthenticationEmail } from '@/lib/email-templates/reauthentication'
import {
  ResendEmailError,
  getEmailFrom,
  isResendConfigured,
  sendResendEmail,
} from '@/lib/email/resend.server'

// Configuration
const SITE_NAME = "AI Business Hub"
const SITE_URL = "https://aibusinesshubhq.com"

// ---------------------------------------------------------------------------
// Supabase Auth "Send Email" hook
//
// This route is the target of the new Supabase project's Send Email hook
// (Auth → Hooks). It replaces the old Lovable email service handler, which
// verified a Lovable-proprietary envelope with LOVABLE_API_KEY and sent via
// Lovable's API. The standard Supabase hook contract is different:
//
//   - Payload: { user, email_data } (see SupabaseAuthEmailHookPayload below)
//   - Verification: Standard Webhooks signature (headers webhook-id,
//     webhook-timestamp, webhook-signature), HMAC-SHA256 keyed with the hook
//     secret Supabase generates when the hook is created.
//   - The confirmation URL is not supplied ready-made; it is built from
//     email_data.token_hash against the project's /auth/v1/verify endpoint.
//
// Env:
//   RESEND_API_KEY            — sends the email via Resend.
//   EMAIL_FROM                — From header (default in resend.server.ts).
//   SUPABASE_AUTH_HOOK_SECRET — hook secret from the Supabase dashboard
//                               ("v1,whsec_…" value; SEND_EMAIL_HOOK_SECRET
//                               is accepted as a fallback name).
//   SUPABASE_URL              — used to build the verify URL
//                               (VITE_SUPABASE_URL as fallback).
//
// Behaviour when unconfigured mirrors the old lazy pattern: nothing is
// constructed at module load, and only this route is disabled (503) when
// RESEND_API_KEY is absent, instead of failing the whole site.
// ---------------------------------------------------------------------------

type AuthEmailActionType =
  | 'signup'
  | 'invite'
  | 'magiclink'
  | 'recovery'
  | 'email_change'
  | 'reauthentication'

/** Normalized shape the template render functions below consume. */
interface AuthEmailData {
  action_type: AuthEmailActionType
  /** Fully built confirmation URL (empty for reauthentication). */
  url: string
  /** Recipient of this send. */
  email: string
  old_email: string | null
  new_email: string | null
  /** OTP code (reauthentication only). */
  token: string | null
  /** Site URL from the hook payload, for templates that link home. */
  site_url: string
}

/** Payload Supabase Auth POSTs to a Send Email hook. */
interface SupabaseAuthEmailHookPayload {
  user: {
    id?: string
    email?: string
    new_email?: string
  }
  email_data: {
    token: string
    token_hash: string
    redirect_to: string
    email_action_type: string
    site_url: string
    token_new?: string
    token_hash_new?: string
  }
}

const EMAIL_DEFINITIONS: Record<
  AuthEmailActionType,
  { subject: string; render: (data: AuthEmailData) => React.ReactElement }
> = {
  signup: {
    subject: 'Confirm your email',
    render: (data) =>
      React.createElement(SignupEmail, {
        siteName: SITE_NAME,
        siteUrl: data.site_url,
        recipient: data.email,
        confirmationUrl: data.url,
      }),
  },
  invite: {
    subject: "You've been invited",
    render: (data) =>
      React.createElement(InviteEmail, {
        siteName: SITE_NAME,
        siteUrl: data.site_url,
        confirmationUrl: data.url,
      }),
  },
  magiclink: {
    subject: 'Your login link',
    render: (data) =>
      React.createElement(MagicLinkEmail, {
        siteName: SITE_NAME,
        confirmationUrl: data.url,
      }),
  },
  recovery: {
    subject: 'Reset your password',
    render: (data) =>
      React.createElement(RecoveryEmail, {
        siteName: SITE_NAME,
        confirmationUrl: data.url,
      }),
  },
  email_change: {
    subject: 'Confirm your new email',
    render: (data) =>
      React.createElement(EmailChangeEmail, {
        siteName: SITE_NAME,
        oldEmail: data.old_email ?? '',
        email: data.email,
        newEmail: data.new_email ?? '',
        confirmationUrl: data.url,
      }),
  },
  reauthentication: {
    subject: 'Your verification code',
    render: (data) =>
      React.createElement(ReauthenticationEmail, { token: data.token ?? '' }),
  },
}

// --- Standard Webhooks signature verification -------------------------------

const TIMESTAMP_TOLERANCE_SECONDS = 5 * 60

function base64Decode(value: string): Uint8Array {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  let diff = a.length ^ b.length
  const len = Math.min(a.length, b.length)
  for (let i = 0; i < len; i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0)
  return diff === 0
}

function hookSecret(): string | undefined {
  return (
    process.env['SUPABASE_AUTH_HOOK_SECRET'] ||
    process.env['SEND_EMAIL_HOOK_SECRET']
  )
}

/** The dashboard secret is "v1,whsec_<base64>"; the HMAC key is the decoded base64. */
function hookSecretKeyBytes(rawSecret: string): Uint8Array {
  let secret = rawSecret.trim()
  if (secret.startsWith('v1,')) secret = secret.slice('v1,'.length)
  if (secret.startsWith('whsec_')) secret = secret.slice('whsec_'.length)
  return base64Decode(secret)
}

async function verifyHookSignature(
  request: Request,
  body: string,
): Promise<boolean> {
  const secret = hookSecret()
  if (!secret) throw new Error('Auth email hook secret is not configured.')

  const id = request.headers.get('webhook-id')
  const timestamp = request.headers.get('webhook-timestamp')
  const signatureHeader = request.headers.get('webhook-signature')
  if (!id || !timestamp || !signatureHeader) return false

  const timestampSeconds = Number(timestamp)
  if (!Number.isFinite(timestampSeconds)) return false
  if (
    Math.abs(Date.now() / 1000 - timestampSeconds) >
    TIMESTAMP_TOLERANCE_SECONDS
  ) {
    return false
  }

  const key = await crypto.subtle.importKey(
    'raw',
    hookSecretKeyBytes(secret) as BufferSource,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signedContent = `${id}.${timestamp}.${body}`
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(signedContent),
  )
  const expected = new Uint8Array(signature)

  for (const entry of signatureHeader.split(' ')) {
    const comma = entry.indexOf(',')
    if (comma === -1) continue
    const version = entry.slice(0, comma)
    const candidateBase64 = entry.slice(comma + 1)
    if (version !== 'v1' || !candidateBase64) continue
    let candidate: Uint8Array
    try {
      candidate = base64Decode(candidateBase64)
    } catch {
      continue
    }
    if (timingSafeEqual(candidate, expected)) return true
  }
  return false
}

// --- Payload normalization ----------------------------------------------------

function buildVerifyUrl(
  tokenHash: string,
  type: string,
  redirectTo: string,
): string {
  const supabaseUrl = (
    process.env['SUPABASE_URL'] ||
    process.env['VITE_SUPABASE_URL'] ||
    ''
  ).replace(/\/$/, '')
  const params = new URLSearchParams({ token: tokenHash, type })
  if (redirectTo) params.set('redirect_to', redirectTo)
  return `${supabaseUrl}/auth/v1/verify?${params.toString()}`
}

function normalizePayload(
  payload: SupabaseAuthEmailHookPayload,
): AuthEmailData | null {
  const user = payload.user ?? ({} as SupabaseAuthEmailHookPayload['user'])
  const data = payload.email_data
  if (!data || typeof data.email_action_type !== 'string') return null

  const siteUrl = data.site_url || SITE_URL
  const currentEmail = user.email ?? ''
  const newEmail = user.new_email ?? null

  switch (data.email_action_type) {
    case 'signup':
    case 'invite':
    case 'magiclink':
    case 'recovery':
      if (!currentEmail || !data.token_hash) return null
      return {
        action_type: data.email_action_type,
        url: buildVerifyUrl(data.token_hash, data.email_action_type, data.redirect_to),
        email: currentEmail,
        old_email: null,
        new_email: null,
        token: data.token ?? null,
        site_url: siteUrl,
      }
    case 'reauthentication':
      if (!currentEmail || !data.token) return null
      return {
        action_type: 'reauthentication',
        url: '',
        email: currentEmail,
        old_email: null,
        new_email: null,
        token: data.token,
        site_url: siteUrl,
      }
    case 'email_change':
    case 'email_change_current':
      // Confirmation sent to the CURRENT address, using the primary token.
      if (!currentEmail || !data.token_hash) return null
      return {
        action_type: 'email_change',
        url: buildVerifyUrl(data.token_hash, 'email_change', data.redirect_to),
        email: currentEmail,
        old_email: currentEmail,
        new_email: newEmail,
        token: data.token ?? null,
        site_url: siteUrl,
      }
    case 'email_change_new':
      // Confirmation sent to the NEW address, using token_new/token_hash_new.
      if (!newEmail || !data.token_hash_new) return null
      return {
        action_type: 'email_change',
        url: buildVerifyUrl(data.token_hash_new, 'email_change', data.redirect_to),
        email: newEmail,
        old_email: currentEmail || null,
        new_email: newEmail,
        token: data.token_new ?? null,
        site_url: siteUrl,
      }
    default:
      return null
  }
}

// --- Route ---------------------------------------------------------------------

function hookError(httpCode: number, message: string) {
  return Response.json(
    { error: { http_code: httpCode, message } },
    { status: httpCode },
  )
}

export const Route = createFileRoute("/lovable/email/auth/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isResendConfigured()) {
          return hookError(
            503,
            'Auth email webhook is not configured on this host.',
          )
        }
        if (!hookSecret()) {
          return hookError(
            500,
            'Auth email hook secret is not configured on this host.',
          )
        }

        const body = await request.text()

        let verified = false
        try {
          verified = await verifyHookSignature(request, body)
        } catch (error) {
          console.error('[auth-email] signature verification error:', error)
          return hookError(500, 'Webhook verification failed')
        }
        if (!verified) {
          return hookError(401, 'Invalid webhook signature')
        }

        let payload: SupabaseAuthEmailHookPayload
        try {
          payload = JSON.parse(body) as SupabaseAuthEmailHookPayload
        } catch {
          return hookError(400, 'Invalid JSON in request body')
        }

        const data = normalizePayload(payload)
        if (!data) {
          return hookError(
            400,
            `Unsupported or malformed auth email action: ${payload?.email_data?.email_action_type ?? 'unknown'}`,
          )
        }

        try {
          const definition = EMAIL_DEFINITIONS[data.action_type]
          const element = definition.render(data)
          const html = await render(element)
          const text = await render(element, { plainText: true })
          await sendResendEmail({
            to: data.email,
            from: getEmailFrom(),
            subject: definition.subject,
            html,
            text,
            tags: [
              { name: 'category', value: 'auth' },
              { name: 'action', value: data.action_type },
            ],
          })
        } catch (error) {
          console.error('[auth-email] send failed:', error)
          if (error instanceof ResendEmailError && !error.retryable) {
            return hookError(400, 'Email send rejected')
          }
          return hookError(500, 'Failed to send email')
        }

        return Response.json({})
      },
    },
  },
})
