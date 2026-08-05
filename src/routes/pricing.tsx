import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { PageHeader, PageShell } from "@/components/site/PageShell";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { plansQuery } from "@/lib/queries/subscriptions";
import { formatCents } from "@/lib/queries/cart";
import { useAuth } from "@/hooks/use-auth";

const SITE_URL = "https://www.aibusinesshubcom.com";

export const Route = createFileRoute("/pricing")({
  loader: ({ context }) => context.queryClient.ensureQueryData(plansQuery).catch(() => null),
  head: () => {
    const title = "Membership pricing — AI Business Hub™";
    const description =
      "Compare Free, Starter, Professional and Enterprise membership tiers for the AI Business Hub operating system.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: `${SITE_URL}/pricing` },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `${SITE_URL}/pricing` }],
    };
  },
  component: PricingPage,
});

function PricingPage() {
  const { data = [], isLoading, error, refetch } = useQuery(plansQuery);
  const { session } = useAuth();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Membership"
        title="Pricing built for operators"
        description="Start free, upgrade when the system starts paying for itself. Every tier includes lifetime access to what you have already unlocked."
      />
      <div className="container-page py-14 sm:py-20">
        {isLoading ? (
          <LoadingBlock label="Loading plans" />
        ) : error ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-4">
            {data.map((plan) => (
              <article
                key={plan.tier}
                className="flex flex-col rounded-2xl border border-border bg-background p-6 shadow-soft"
              >
                <h2 className="font-display text-lg font-semibold text-ink">{plan.name}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{plan.tagline}</p>
                <p className="mt-4 font-display text-3xl font-semibold text-ink">
                  {plan.priceCents === 0 ? "Free" : formatCents(plan.priceCents)}
                  {plan.priceCents > 0 && (
                    <span className="text-sm font-normal text-muted-foreground">
                      /{plan.recurringInterval ?? "month"}
                    </span>
                  )}
                </p>
                <ul className="mt-5 flex-1 space-y-2 text-sm text-muted-foreground">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button asChild className="mt-6 rounded-xl">
                  {session ? (
                    <Link to="/subscription" search={{ plan: plan.tier }}>
                      {plan.priceCents === 0 ? "Current baseline" : `Choose ${plan.name}`}
                    </Link>
                  ) : (
                    <Link to="/register">
                      {plan.priceCents === 0 ? "Create free account" : `Get ${plan.name}`}
                    </Link>
                  )}
                </Button>
              </article>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
