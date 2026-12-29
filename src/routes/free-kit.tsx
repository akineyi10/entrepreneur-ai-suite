import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, Download, Gift } from "lucide-react";
import { toast } from "sonner";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { useAuth } from "@/hooks/use-auth";
import { productsQuery, useEntitlements } from "@/lib/queries/commerce";
import { useLeadCapture } from "@/lib/queries/newsletter";
import { track } from "@/lib/analytics";

const KIT_SLUG = "quickstart-kit";
const title = "Start Free: The AI Business Quickstart Kit — AI Business Hub™";
const description =
  "The first 3 AI systems every business needs — set up in an afternoon. Free. No tech skills, no fluff.";

/** Funnel copy pack: aibusinesshub-free-kit-funnel.md */
const KIT_BULLETS = [
  "The Quickstart Checklist — your first 3 AI systems, step by step",
  "10 starter prompts that save an hour a day",
  "The Learn → Template → Checklist method we teach inside the Hub",
];

export const Route = createFileRoute("/free-kit")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://aibusinesshubhq.com/free-kit" }],
  }),
  component: FreeKitPage,
});

function FreeKitPage() {
  const { userId } = useAuth();
  const products = useQuery(productsQuery);
  const { slugs, acquire } = useEntitlements();
  const subscribe = useLeadCapture();
  const [email, setEmail] = useState("");
  const [claimed, setClaimed] = useState(false);

  const kit = (products.data ?? []).find((p) => p.slug === KIT_SLUG);
  const owned = slugs.includes(KIT_SLUG);
  const done = claimed || owned;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) return;
    if (!userId) {
      // Funnel path: capture the lead, then show the thank-you state.
      subscribe.mutate(
        { email, source: "free-kit", userId },
        {
          onSuccess: () => setClaimed(true),
          onError: (err) =>
            toast.error("Could not save your email", { description: (err as Error).message }),
        },
      );
      return;
    }
    subscribe.mutate({ email, source: "free-kit", userId });
    if (!kit) return;
    acquire.mutate(
      {
        slug: kit.slug,
        title: kit.title,
        accessType: kit.accessType,
        priceLabel: kit.priceLabel,
        version: kit.version,
      },
      {
        onSuccess: () => {
          setClaimed(true);
          track("asset_download", { product: kit.slug, source: "free-kit" });
        },
        onError: (err) =>
          toast.error("Could not claim the kit", { description: (err as Error).message }),
      },
    );
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Free download"
        title="Start Free: The AI Business Quickstart Kit"
        description="The first 3 AI systems every business needs — set up in an afternoon. Free. No tech skills, no fluff."
      />

      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-start">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-success/12 px-3 py-1 text-xs font-medium text-success">
              <Gift className="size-3.5" aria-hidden="true" />
              Free forever · lifetime Version 1.x updates
            </span>
            <h2 className="mt-5 font-display text-2xl font-semibold text-ink">
              What&apos;s inside the kit
            </h2>
            <ul className="mt-6 space-y-3">
              {KIT_BULLETS.map((b) => (
                <li key={b} className="flex gap-3 text-sm text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  {b}
                </li>
              ))}
            </ul>
            {products.isLoading ? (
              <div className="mt-6">
                <LoadingBlock label="Loading the kit" />
              </div>
            ) : products.error ? (
              <div className="mt-6">
                <ErrorState
                  title="We couldn't load the kit details"
                  description="The kit itself is still free — this was a connection problem. You can still claim it with the form, and if anything goes wrong, contact us and we will add it to your library manually."
                  onRetry={() => void products.refetch()}
                />
              </div>
            ) : kit ? (
              <p className="mt-6 text-sm text-muted-foreground">
                {kit.assetIds.length} assets · v{kit.version} ·{" "}
                <Link
                  to="/store/$slug"
                  params={{ slug: kit.slug }}
                  className="font-medium text-primary hover:underline"
                >
                  See the full product page
                </Link>
              </p>
            ) : null}
          </div>

          <div
            aria-live="polite"
            className="rounded-3xl border border-border bg-brand-soft/60 p-8 shadow-soft"
          >
            {done ? (
              <div className="text-center">
                <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-success text-white">
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-5 font-display text-xl font-semibold text-ink">
                  You&apos;re in 👑 Check your inbox
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Your Free Kit is on its way to your email — or grab it right now:
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button asChild size="lg" className="rounded-xl">
                    <a href="/ai-business-quickstart-kit.pdf" download>
                      <Download className="size-4" aria-hidden="true" />
                      Download your Free Kit
                    </a>
                  </Button>
                </div>
                <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
                  While you&apos;re here, see the full systems inside the Hub:
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  <Button asChild className="rounded-xl">
                    <Link to="/store">
                      Browse the Store
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="rounded-xl">
                    <Link to="/pricing">See Membership Plans</Link>
                  </Button>
                </div>
                {userId && (
                  <p className="mt-5 text-sm text-muted-foreground">
                    Signed in? The kit is also in{" "}
                    <Link to="/my-library" className="font-medium text-primary hover:underline">
                      My Library
                    </Link>{" "}
                    —{" "}
                    <Link
                      to="/downloads"
                      search={{ product: KIT_SLUG }}
                      className="font-medium text-primary hover:underline"
                    >
                      download the assets
                    </Link>
                    .
                  </p>
                )}
              </div>
            ) : (
              <>
                <h2 className="font-display text-xl font-semibold text-ink">
                  Claim your free kit
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {userId
                    ? "Confirm your email and we'll drop the kit into your library."
                    : "Enter your email and we'll send the kit straight to your inbox."}
                </p>
                <form onSubmit={onSubmit} className="mt-6 space-y-3">
                  <label htmlFor="free-kit-email" className="sr-only">
                    Email address
                  </label>
                  <Input
                    id="free-kit-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 rounded-xl bg-background"
                  />
                  <Button
                    type="submit"
                    size="lg"
                    className="h-12 w-full rounded-xl"
                    disabled={subscribe.isPending || acquire.isPending}
                  >
                    {subscribe.isPending || acquire.isPending ? "Sending…" : "Send My Free Kit"}
                  </Button>
                </form>
                <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
                  Free forever. No card required. Unsubscribe anytime. From AI Business Hub
                  (E10 LLC), founder Olatunde Akindunmade.
                </p>
                {!userId && (
                  <p className="mt-4 text-center text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link to="/login" search={{ redirect: undefined }} className="font-medium text-primary hover:underline">
                      Sign in
                    </Link>{" "}
                    or{" "}
                    <Link to="/register" className="font-medium text-primary hover:underline">
                      create one free
                    </Link>
                    .
                  </p>
                )}
                <p className="mt-6 border-t border-border/70 pt-5 text-center text-sm text-muted-foreground">
                  Want it all done for you? The Starter System™ installs your first 5 systems —{" "}
                  <Link to="/store" className="font-medium text-primary hover:underline">
                    $149 →
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </PageShell>
  );
}