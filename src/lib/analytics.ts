/**
 * Lightweight, provider-agnostic analytics layer.
 *
 * Events are always buffered in-memory (readable via `recentEvents()` for
 * debugging) and forwarded to any provider that happens to be present:
 * Google Analytics (gtag) or PostHog. With no provider configured nothing
 * is sent over the network, so this is safe to call from anywhere.
 */

export type AnalyticsEvent =
  | "page_view"
  | "search"
  | "asset_view"
  | "asset_download"
  | "asset_favorite"
  | "asset_share"
  | "asset_progress"
  | "recommendation_click"
  | "lead_capture"
  | "sign_up"
  | "sign_in"
  | "checkout_start"
  | "add_to_cart"
  | "remove_from_cart"
  | "subscription_start"
  | "purchase";

type Props = Record<string, string | number | boolean | undefined>;

type Recorded = { event: AnalyticsEvent; props: Props; at: number };

const buffer: Recorded[] = [];
const MAX = 50;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    posthog?: { capture: (event: string, props?: Props) => void };
  }
}

export function track(event: AnalyticsEvent, props: Props = {}): void {
  const clean: Props = {};
  for (const [k, v] of Object.entries(props)) if (v !== undefined) clean[k] = v;

  buffer.push({ event, props: clean, at: Date.now() });
  if (buffer.length > MAX) buffer.shift();

  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", event, clean);
    window.posthog?.capture(event, clean);
  } catch {
    // Analytics must never break the app.
  }
  if (import.meta.env.DEV) {
    console.debug("[analytics]", event, clean);
  }
}

export function trackPageView(path: string, title?: string): void {
  track("page_view", { page_path: path, page_title: title });
}

export function recentEvents(): Recorded[] {
  return [...buffer];
}
