import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { StripeEmbeddedCheckout } from "@/components/StripeEmbeddedCheckout";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { formatCents } from "@/lib/queries/cart";
import { plansQuery, useSubscription } from "@/lib/queries/subscriptions";
import { getStripeEnvironment, paymentsConfigured } from "@/lib/stripe";
import { createPortalSession } from "@/utils/payments.functions";

export const Route = createFileRoute("/_authenticated/subscription")({
  validateSearch: (search: Record<string, unknown>): { plan: string | undefined } => ({
    plan: typeof search["plan"] === "string" ? (search["plan"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Membership — AI Business Hub™" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SubscriptionPage,
});

function SubscriptionPage() {
  const { plan: selected } = Route.useSearch();
  const plans = useQuery(plansQuery);
  const { subscription, tier, isActive, isPastDue, isLoading, error, refetch } = useSubscription();

  if (isLoading || plans.isLoading) return <LoadingBlock label="Loading your membership" />;

  const configured = paymentsConfigured();
  const selectedPlan = (plans.data ?? []).find((p) => p.tier === selected && p.priceCents > 0);

  return (
    <AppShell
      title="Membership"
      description="Your plan, renewal date, and upgrade options."
      actions={
        <Button asChild variant="outline" className="rounded-xl">
          <Link to="/billing">Billing & receipts</Link>
        </Button>
      }
    >
      <PaymentTestModeBanner />
      {error ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
            <h2 className="font-display text-sm font-semibold text-ink">Current plan</h2>
            <p className="mt-2 font-display text-2xl font-semibold capitalize text-ink">{tier}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {isActive && subscription
                ? `${subscription.status}${
                    subscription.current_period_end
                      ? ` · renews ${subscription.current_period_end.slice(0, 10)}`
                      : ""
                  }${subscription.cancel_at_period_end ? " · cancels at period end" : ""}`
                : "You are on the free tier. Upgrade any time — your existing purchases stay yours."}
            </p>
            {isPastDue && (
              <p className="mt-3 rounded-xl bg-warning/10 px-4 py-3 text-sm text-ink">
                Your last payment did not clear. Update your payment method to keep access — we
                retry automatically.
              </p>
            )}
            {isActive && (
              <Button
                className="mt-4 rounded-xl"
                variant="outline"
                onClick={async () => {
                  const result = await createPortalSession({
                    data: {
                      environment: getStripeEnvironment(),
                      returnUrl: `${window.location.origin}/subscription`,
                    },
                  });
                  if ("error" in result) {
                    toast.error("Could not open billing portal", { description: result.error });
                    return;
                  }
                  window.open(result.url, "_blank", "noopener,noreferrer");
                }}
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                Manage in billing portal
              </Button>
            )}
          </section>

          {selectedPlan && configured && (
            <section aria-label="Membership checkout" className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-ink">
                Subscribe to {selectedPlan.name}
              </h2>
              <StripeEmbeddedCheckout
                intent={{ mode: "subscription", planTier: selectedPlan.tier }}
                returnUrl={`${window.location.origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}`}
              />
            </section>
          )}

          <div className="grid gap-6 lg:grid-cols-4">
            {(plans.data ?? []).map((plan) => (
              <article
                key={plan.tier}
                className="flex flex-col rounded-2xl border border-border bg-background p-6 shadow-soft"
              >
                <h3 className="font-display text-base font-semibold text-ink">{plan.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{plan.tagline}</p>
                <p className="mt-3 font-display text-2xl font-semibold text-ink">
                  {plan.priceCents === 0 ? "Free" : formatCents(plan.priceCents)}
                </p>
                <ul className="mt-4 flex-1 space-y-2 text-sm text-muted-foreground">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                {plan.tier === tier ? (
                  <p className="mt-5 rounded-xl bg-muted px-4 py-2 text-center text-sm font-medium text-ink">
                    Current plan
                  </p>
                ) : plan.priceCents === 0 ? null : (
                  <Button asChild className="mt-5 rounded-xl">
                    <Link to="/subscription" search={{ plan: plan.tier }}>
                      {isActive ? "Switch to this plan" : `Choose ${plan.name}`}
                    </Link>
                  </Button>
                )}
              </article>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
