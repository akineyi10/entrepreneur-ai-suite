import Stripe from 'stripe';

const getEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`${key} is not configured`);
  return value;
};

const getEnvOptional = (...keys: string[]): string | undefined => {
  for (const key of keys) {
    const value = process.env[key];
    if (value) return value;
  }
  return undefined;
};

export type StripeEnv = 'sandbox' | 'live';

/**
 * Direct Stripe integration (no Lovable connector gateway).
 *
 * Secret key resolution, per environment:
 *   sandbox -> STRIPE_SANDBOX_SECRET_KEY, falling back to STRIPE_SECRET_KEY
 *   live    -> STRIPE_LIVE_SECRET_KEY,    falling back to STRIPE_SECRET_KEY
 * The resolved key's prefix must match the environment (sk_test_/rk_test_
 * for sandbox, sk_live_/rk_live_ for live) so a live key can never be used
 * in sandbox mode or vice versa by accident.
 */
export function getConnectionApiKey(env: StripeEnv): string {
  const key =
    env === 'sandbox'
      ? getEnvOptional('STRIPE_SANDBOX_SECRET_KEY', 'STRIPE_SECRET_KEY')
      : getEnvOptional('STRIPE_LIVE_SECRET_KEY', 'STRIPE_SECRET_KEY');
  if (!key) {
    throw new Error(
      env === 'sandbox'
        ? 'STRIPE_SANDBOX_SECRET_KEY (or STRIPE_SECRET_KEY) is not configured'
        : 'STRIPE_LIVE_SECRET_KEY (or STRIPE_SECRET_KEY) is not configured',
    );
  }
  const expectedPrefixes =
    env === 'sandbox' ? ['sk_test_', 'rk_test_'] : ['sk_live_', 'rk_live_'];
  if (!expectedPrefixes.some((prefix) => key.startsWith(prefix))) {
    throw new Error(
      `Stripe ${env} key must start with ${expectedPrefixes.join(' or ')}; check the configured secret key for the ${env} environment`,
    );
  }
  return key;
}

export function createStripeClient(env: StripeEnv): Stripe {
  const secretKey = getConnectionApiKey(env);

  return new Stripe(secretKey, {
    apiVersion: '2026-03-25.dahlia',
    // Fetch-based client: required on Cloudflare Workers (no Node https).
    // Requests go straight to https://api.stripe.com — no gateway proxy.
    httpClient: Stripe.createFetchHttpClient(),
  });
}

export function getStripeErrorMessage(error: unknown): string {
  if (error && typeof error === 'object') {
    const stripeError = error as {
      message?: string; type?: string; code?: string; decline_code?: string; param?: string; requestId?: string;
      raw?: { message?: string; type?: string; code?: string; decline_code?: string; param?: string; requestId?: string };
    };
    const message = stripeError.raw?.message ?? stripeError.message;
    if (message) {
      const details = [
        stripeError.raw?.type ?? stripeError.type,
        stripeError.raw?.code ?? stripeError.code,
        stripeError.raw?.decline_code ?? stripeError.decline_code,
        stripeError.raw?.param ?? stripeError.param,
        stripeError.raw?.requestId ?? stripeError.requestId,
      ].filter(Boolean);
      return details.length ? `${message} (${details.join(', ')})` : message;
    }
  }
  return 'Stripe request failed';
}

/**
 * Webhook signature verification for direct Stripe webhooks.
 *
 * Signing secret resolution, per environment:
 *   sandbox -> STRIPE_SANDBOX_WEBHOOK_SECRET, falling back to STRIPE_WEBHOOK_SECRET
 *   live    -> STRIPE_LIVE_WEBHOOK_SECRET,    falling back to STRIPE_WEBHOOK_SECRET
 * Each endpoint registered in the Stripe dashboard (one per environment)
 * has its own whsec_ signing secret.
 */
function getWebhookSecret(env: StripeEnv): string {
  const secret =
    env === 'sandbox'
      ? getEnvOptional('STRIPE_SANDBOX_WEBHOOK_SECRET', 'STRIPE_WEBHOOK_SECRET')
      : getEnvOptional('STRIPE_LIVE_WEBHOOK_SECRET', 'STRIPE_WEBHOOK_SECRET');
  if (!secret) {
    throw new Error(
      env === 'sandbox'
        ? 'STRIPE_SANDBOX_WEBHOOK_SECRET (or STRIPE_WEBHOOK_SECRET) is not configured'
        : 'STRIPE_LIVE_WEBHOOK_SECRET (or STRIPE_WEBHOOK_SECRET) is not configured',
    );
  }
  return secret;
}

export async function verifyWebhook(
  req: Request,
  env: StripeEnv,
): Promise<{ type: string; data: { object: any } }> {
  const signature = req.headers.get('stripe-signature');
  const body = await req.text();
  const secret = getWebhookSecret(env);

  if (!signature || !body) throw new Error('Missing signature or body');

  let timestamp: string | undefined;
  const v1Signatures: string[] = [];
  for (const part of signature.split(',')) {
    const [key, value] = part.split('=', 2);
    if (key === 't') timestamp = value;
    if (key === 'v1' && value) v1Signatures.push(value);
  }
  if (!timestamp || v1Signatures.length === 0) throw new Error('Invalid signature format');

  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (age > 300) throw new Error('Webhook timestamp too old');

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signed = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${timestamp}.${body}`));
  const expected = Buffer.from(new Uint8Array(signed)).toString('hex');
  if (!v1Signatures.includes(expected)) throw new Error('Invalid webhook signature');

  return JSON.parse(body);
}
