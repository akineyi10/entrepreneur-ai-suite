import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, Gift, Sparkles } from "lucide-react";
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
const title = "Free AI Business QuickStart Kit™ — AI Business Hub™";
const description =
  "Claim the free AI Business QuickStart Kit™: starter frameworks, worksheets, and AI prompts added straight to your library.";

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
    links: [{ rel: "canonical", href: "https://www.aibusinesshubcom.com/free-kit" }],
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
    if (!email.trim() || !kit) return;
    subscribe.mutate({ email, source: "free-kit", userId });
    if (!userId) {
      toast.info("Create a free account", {
        description: "We've saved your email — the kit lands in My Library once you're signed in.",
      });
      return;
    }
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
        title="AI Business QuickStart Kit™"
        description="A free starter bundle of frameworks, worksheets, and AI prompts — added directly to your library, no payment details required."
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
            {products.isLoading ? (
              <div className="mt-5">
                <LoadingBlock label="Loading the kit" />
              </div>
            ) : products.error ? (
              <div className="mt-5">
                <ErrorState
                  title="We couldn't load the kit details"
                  description="The kit itself is still free — this was a connection problem. Retry, and if it keeps happening, contact us and we will add it to your library manually."
                  onRetry={() => void products.refetch()}
                />
              </div>
            ) : (
              <>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {kit?.summary ??
                    "A curated starter set from the Master Asset Vault to get your first AI system running this week."}
                </p>
                <ul className="mt-6 space-y-3">
                  {(kit?.highlights ?? []).map((h) => (
                    <li key={h} className="flex gap-3 text-sm text-muted-foreground">
                      <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                      {h}
                    </li>
                  ))}
                </ul>
                {kit && (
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
                )}
              </>
            )}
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
                  Your kit is ready
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  The AI Business QuickStart Kit™ has been added to My Library. Email delivery is a
                  demo step for now — everything is available in your account right away.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button asChild className="rounded-xl">
                    <Link to="/my-library">
                      Open My Library
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="rounded-xl">
                    <Link to="/downloads" search={{ product: KIT_SLUG }}>
                      Download the assets
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="font-display text-xl font-semibold text-ink">
                  Claim your free kit
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {userId
                    ? "Confirm your email and we'll drop the kit into your library."
                    : "Enter your email, then create a free account to unlock the kit instantly."}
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
                    disabled={acquire.isPending || products.isLoading}
                  >
                    {acquire.isPending ? "Adding to your library…" : "Get the free kit"}
                  </Button>
                </form>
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
              </>
            )}
          </div>
        </div>
      </section>
    </PageShell>
  );
}