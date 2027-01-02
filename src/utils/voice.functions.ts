import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type VoiceSessionResult =
  | { token: string; model: string; minutesLeft: number }
  | {
      error: string;
      code: "not_eligible" | "cap_reached" | "not_configured" | "upstream";
    };

const LIVE_MODEL = "gemini-live-1";
const MONTHLY_CAP_SECONDS = 300 * 60; // 300 included minutes per month
const ELIGIBLE_TIERS = ["pro", "professional", "enterprise"];
const ACTIVE_STATUSES = ["active", "trialing", "past_due"];

/**
 * Mints a single-use Gemini Live ephemeral token for an eligible member.
 * The API key never leaves the server: the browser receives a token that
 * can start one Live session (3-minute window, 30-minute life) and connects
 * to Google's constrained endpoint with it. Eligibility (Pro/Enterprise)
 * and the monthly minute cap are checked here, server-side, against the
 * member's own subscription and voice_usage rows.
 */
export const createVoiceSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<VoiceSessionResult> => {
    const apiKey = process.env["GEMINI_API_KEY"];
    if (!apiKey) {
      return { error: "Voice is not configured yet.", code: "not_configured" };
    }

    const { supabase } = context;
    const { data: sub } = await supabase
      .from("subscriptions")
      .select("plan_tier,status,current_period_end")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const endsAt = sub?.current_period_end
      ? new Date(sub.current_period_end)
      : null;
    const withinPeriod = !endsAt || endsAt.getTime() > Date.now();
    const isActive = Boolean(
      sub &&
        ((ACTIVE_STATUSES.includes(sub.status) && withinPeriod) ||
          (sub.status === "canceled" &&
            endsAt &&
            endsAt.getTime() > Date.now())),
    );
    const tier = isActive ? (sub?.plan_tier ?? "free") : "free";
    if (!ELIGIBLE_TIERS.includes(tier)) {
      return {
        error:
          "Live voice calls are included with Pro and Enterprise memberships.",
        code: "not_eligible",
      };
    }

    const monthStart = new Date();
    monthStart.setUTCDate(1);
    monthStart.setUTCHours(0, 0, 0, 0);
    const { data: usage } = await supabase
      .from("voice_usage")
      .select("seconds")
      .gte("started_at", monthStart.toISOString());
    const usedSeconds = (usage ?? []).reduce(
      (sum, r) => sum + (r.seconds ?? 0),
      0,
    );
    if (usedSeconds >= MONTHLY_CAP_SECONDS) {
      return {
        error:
          "You have used this month's included voice minutes. They reset on the 1st.",
        code: "cap_reached",
      };
    }
    const minutesLeft = Math.floor((MONTHLY_CAP_SECONDS - usedSeconds) / 60);

    const now = Date.now();
    try {
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/auth_tokens",
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            uses: 1,
            expireTime: new Date(now + 30 * 60 * 1000).toISOString(),
            newSessionExpireTime: new Date(now + 3 * 60 * 1000).toISOString(),
          }),
        },
      );
      if (!response.ok) {
        console.error(
          "[voice] token mint failed",
          response.status,
          await response.text(),
        );
        return {
          error: "Voice could not start right now. Please try again in a moment.",
          code: "upstream",
        };
      }
      const payload = (await response.json()) as { name?: string };
      if (!payload.name) {
        return {
          error: "Voice could not start right now. Please try again in a moment.",
          code: "upstream",
        };
      }
      return { token: payload.name, model: LIVE_MODEL, minutesLeft };
    } catch (error) {
      console.error("[voice] token mint error", error);
      return {
        error: "Voice could not start right now. Please try again in a moment.",
        code: "upstream",
      };
    }
  });
