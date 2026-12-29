import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { getStripeEnvironment, paymentsConfigured } from "@/lib/stripe";
import { QUERY_TIMEOUT_MS, withTimeout } from "@/lib/queries/timeout";

export interface SubscriptionPlan {
  tier: string;
  name: string;
  tagline: string;
  priceCents: number;
  currency: string;
  recurringInterval: string | null;
  priceId: string | null;
  features: string[];
}

export interface SubscriptionRecord {
  id: string;
  plan_tier: string;
  price_id: string;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

async function fetchPlans(): Promise<SubscriptionPlan[]> {
    const { data, error } = await supabase
      .from("subscription_plans")
      .select("tier,name,tagline,price_cents,currency,recurring_interval,price_id,features")
      .eq("active", true)
      .order("sort_order");
    if (error) throw error;
    return (data ?? []).map((r) => ({
      tier: r.tier,
      name: r.name,
      tagline: r.tagline,
      priceCents: r.price_cents,
      currency: r.currency,
      recurringInterval: r.recurring_interval,
      priceId: r.price_id,
      features: r.features ?? [],
    }));
}

export const plansQuery = queryOptions({
  queryKey: ["subscription-plans"],
  staleTime: 10 * 60 * 1000,
  retry: 1,
  queryFn: () => withTimeout(fetchPlans(), QUERY_TIMEOUT_MS, "Membership plans request"),
});

const ACTIVE = ["active", "trialing", "past_due"];

export function useSubscription() {
  const { userId } = useAuth();
  const environment = paymentsConfigured() ? getStripeEnvironment() : "sandbox";

  const query = useQuery({
    queryKey: ["subscription", userId, environment],
    enabled: Boolean(userId),
    queryFn: async (): Promise<SubscriptionRecord | null> => {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("id,plan_tier,price_id,status,current_period_end,cancel_at_period_end")
        .eq("environment", environment)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data ?? null;
    },
  });

  const sub = query.data ?? null;
  const endsAt = sub?.current_period_end ? new Date(sub.current_period_end) : null;
  const withinPeriod = !endsAt || endsAt.getTime() > Date.now();
  const isActive = Boolean(
    sub && ((ACTIVE.includes(sub.status) && withinPeriod) || (sub.status === "canceled" && endsAt && endsAt.getTime() > Date.now())),
  );

  return {
    subscription: sub,
    tier: isActive ? (sub?.plan_tier ?? "free") : "free",
    isActive,
    isPastDue: sub?.status === "past_due",
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useLicenses() {
  const { userId } = useAuth();
  return useQuery({
    queryKey: ["licenses", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("licenses")
        .select("id,product_slug,license_key,license_type,seats,activations,status,issued_at,expires_at")
        .order("issued_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}
