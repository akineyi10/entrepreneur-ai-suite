import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, Download, Gift, Loader2, Mail, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingBlock } from "@/components/state/DataStates";
import { useAuth } from "@/hooks/use-auth";
import { productsQuery, useEntitlements } from "@/lib/queries/commerce";
import { useLeadCapture } from "@/lib/queries/newsletter";
import { track } from "@/lib/analytics";
import { emailSequences, type LeadMagnet } from "@/data/marketing";
import { saveTextFile } from "@/lib/content/save-file";
import { buildProductFile } from "@/utils/downloads.functions";

/**
 * Shared lead-magnet funnel: landing content, email capture, and automatic
 * delivery of the matching free product into the member's library.
 */
export function LeadMagnetPage({ magnet }: { magnet: LeadMagnet }) {
  const { userId } = useAuth();
  const products = useQuery(productsQuery);
  const { slugs, acquire } = useEntitlements();
  const subscribe = useLeadCapture();
  const [email, setEmail] = useState("");
  const [claimed, setClaimed] = useState(false);
  const [downloading, setDownloading] = useState(false);

  async function downloadNow() {
    setDownloading(true);
    try {
      const result = await buildProductFile({ data: { productSlug: magnet.productSlug } });
      if (!result.ok) {
        toast.error("Download unavailable", { description: result.reason });
        return;
      }
      saveTextFile(result.filename, result.content);
      track("asset_download", { product: magnet.productSlug, source: "lead-magnet-file" });
    } catch (err) {
      toast.error("Download failed", { description: (err as Error).message });
    } finally {
      setDownloading(false);
    }
  }

  const product = (products.data ?? []).find((p) => p.slug === magnet.productSlug);
  const owned = slugs.includes(magnet.productSlug);
  const done = claimed || owned;
  const sequence = emailSequences.find((s) => s.id === magnet.sequenceId);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim() || !product) return;
    subscribe.mutate({ email, source: magnet.productSlug, userId });
    if (!userId) {
      toast.info("Create a free account", {
        description: "We've saved your email — your download unlocks once you're signed in.",
      });
      return;
    }
    acquire.mutate(
      {
        slug: product.slug,
        title: product.title,
        accessType: product.accessType,
        priceLabel: product.priceLabel,
        version: product.version,
      },
      {
        onSuccess: () => {
          setClaimed(true);
          track("asset_download", { product: product.slug, source: "lead-magnet" });
          toast.success("Added to My Library", { description: product.title });
        },
        onError: (err) =>
          toast.error("Could not add the download", { description: (err as Error).message }),
      },
    );
  }

  return (
    <PageShell>
      <PageHeader eyebrow={magnet.eyebrow} title={magnet.title} description={magnet.description} />

      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-start">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-success/12 px-3 py-1 text-xs font-medium text-success">
              <Gift className="size-3.5" aria-hidden="true" />
              {magnet.promise}
            </span>
            <ul className="mt-6 space-y-3">
              {magnet.bullets.map((b) => (
                <li key={b} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            {products.isLoading ? (
              <div className="mt-8">
                <LoadingBlock label="Loading the download" />
              </div>
            ) : product ? (
              <div className="mt-8 rounded-2xl border border-border bg-muted/40 p-5">
                <p className="font-display text-sm font-semibold text-ink">{product.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{product.summary}</p>
                <p className="mt-3 text-xs text-muted-foreground">
                  Version {product.version} · {product.assetIds.length} assets included
                </p>
              </div>
            ) : null}

            {sequence ? (
              <div className="mt-6 rounded-2xl border border-border bg-background p-5 shadow-soft">
                <p className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
                  <Mail className="size-4 text-primary" aria-hidden="true" />
                  What lands in your inbox
                </p>
                <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {sequence.steps.slice(0, 3).map((step) => (
                    <li key={step.subject}>
                      <span className="font-medium text-ink">{step.offset}:</span> {step.subject}
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </div>

          <div className="rounded-2xl border border-border bg-background p-6 shadow-soft">
            {done ? (
              <div className="text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-success/12 text-success">
                  <CheckCircle2 className="size-6" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-display text-xl font-semibold text-ink">
                  It's in your library
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {magnet.title} is ready in My Library, along with every asset it includes.
                </p>
                <div className="mt-6 flex flex-col gap-2">
                  <Button
                    className="rounded-xl"
                    disabled={downloading}
                    onClick={() => void downloadNow()}
                  >
                    {downloading ? (
                      <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    ) : (
                      <Download className="size-4" aria-hidden="true" />
                    )}
                    {downloading ? "Preparing your file…" : "Download it now (Markdown)"}
                  </Button>
                  <Button asChild className="rounded-xl">
                    <Link to="/my-library">
                      Open My Library
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="rounded-xl">
                    <Link to="/journey">Start the 7-Day Journey</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-ink">
                    Send it to my library
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    Enter your email to claim {magnet.title}. Free forever, unsubscribe anytime.
                  </p>
                </div>
                <div>
                  <label htmlFor="lead-email" className="text-sm font-medium text-ink">
                    Email address
                  </label>
                  <Input
                    id="lead-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@business.com"
                    className="mt-1.5 rounded-xl"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full rounded-xl"
                  disabled={acquire.isPending || !product}
                >
                  {acquire.isPending ? "Adding…" : "Claim my free download"}
                  <Sparkles className="size-4" aria-hidden="true" />
                </Button>
                {!userId ? (
                  <p className="text-center text-xs text-muted-foreground">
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
                ) : null}
              </form>
            )}

            <div className="mt-6 border-t border-border pt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                More free resources
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link to="/free-kit" className="text-primary hover:underline">
                    AI Business QuickStart Kit™
                  </Link>
                </li>
                <li>
                  <Link to="/prompt-pack" className="text-primary hover:underline">
                    Free AI Prompt Pack
                  </Link>
                </li>
                <li>
                  <Link to="/vision-worksheet" className="text-primary hover:underline">
                    Business Vision Worksheet™
                  </Link>
                </li>
                <li>
                  <Link to="/newsletter" className="text-primary hover:underline">
                    The weekly AI business newsletter
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}