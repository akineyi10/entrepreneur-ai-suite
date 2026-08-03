import { useEffect, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, Gift, Sparkles, Target, Vault } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { productsQuery, useEntitlements } from "@/lib/queries/commerce";

const KIT_SLUG = "quickstart-kit";

export const Route = createFileRoute("/_authenticated/welcome")({
  head: () => ({
    meta: [
      { title: "Welcome — AI Business Hub™" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: WelcomePage,
});

function WelcomePage() {
  const { profile } = useAuth();
  const products = useQuery(productsQuery);
  const { slugs, isLoading, acquire } = useEntitlements();
  const claimed = useRef(false);

  const kit = (products.data ?? []).find((p) => p.slug === KIT_SLUG);
  const owned = slugs.includes(KIT_SLUG);

  useEffect(() => {
    if (claimed.current || isLoading || !kit || owned || acquire.isPending) return;
    claimed.current = true;
    acquire.mutate({
      slug: kit.slug,
      title: kit.title,
      accessType: kit.accessType,
      priceLabel: kit.priceLabel,
      version: kit.version,
    });
  }, [isLoading, kit, owned, acquire]);

  const firstName = (profile?.full_name ?? "").split(" ")[0];

  const steps = [
    {
      icon: Gift,
      title: "Your free QuickStart Kit is in My Library",
      body: `${kit?.assetIds.length ?? 12} starter assets — frameworks, worksheets, prompts and a diagram — ready to use today.`,
      to: "/my-library" as const,
      label: "Open My Library",
    },
    {
      icon: Target,
      title: "Choose your first goal",
      body: "Tell the workspace what you're building so your dashboard and Copilot recommend the right next step.",
      to: "/goals" as const,
      label: "Set your goal",
    },
    {
      icon: Vault,
      title: "Explore the Master Asset Vault",
      body: "10 frameworks, 20 worksheets, 100 prompts and 10 diagrams, all searchable and linked.",
      to: "/vault" as const,
      label: "Browse the vault",
    },
    {
      icon: Sparkles,
      title: "Ask the AI Copilot",
      body: "Describe where you're stuck and get a next action drawn from your own vault and progress.",
      to: "/copilot" as const,
      label: "Open the Copilot",
    },
  ];

  return (
    <AppShell
      title={firstName ? `Welcome, ${firstName}` : "Welcome to AI Business Hub™"}
      description="Work smarter. Build faster. Grow with AI — here's how to start in the next ten minutes."
      actions={
        <Button asChild className="rounded-xl">
          <Link to="/dashboard">
            Go to my workspace
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      }
    >
      <div className="space-y-6">
        <section
          aria-live="polite"
          className="rounded-3xl border border-border bg-brand-soft/60 p-8 shadow-soft"
        >
          {isLoading || products.isLoading ? (
            <LoadingBlock label="Setting up your workspace" />
          ) : owned ? (
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-success text-white">
                <CheckCircle2 className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  {kit?.title ?? "Your free kit"} has been added to your library
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  No payment details, no expiry — it stays yours with lifetime v1.x updates.
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Adding your free AI Business QuickStart Kit™…
            </p>
          )}
        </section>

        <section aria-labelledby="next-steps" className="space-y-4">
          <h2 id="next-steps" className="font-display text-lg font-semibold text-ink">
            Your first four steps
          </h2>
          <ol className="grid gap-5 md:grid-cols-2">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className="flex flex-col rounded-2xl border border-border bg-background p-6 shadow-soft"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <step.icon className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Step {i + 1}
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                <Button asChild variant="outline" size="sm" className="mt-5 w-fit rounded-xl">
                  <Link to={step.to}>
                    {step.label}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </AppShell>
  );
}
