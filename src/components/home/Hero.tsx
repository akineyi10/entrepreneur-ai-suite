import { ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useCatalogStats } from "@/lib/queries/catalog";
import { HeroDashboard } from "./HeroDashboard";

export function Hero() {
  const stats = useCatalogStats();
  const strip = [
    { label: "Assets in the vault", value: stats.assets },
    { label: "Business systems", value: stats.systems },
    { label: "Product bundles", value: stats.products },
  ];
  return (
    <section id="top" className="relative isolate overflow-hidden bg-background pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 h-[36rem] bg-[radial-gradient(60%_60%_at_50%_0%,var(--brand-soft),transparent_70%)]"
      />
      <div className="container-page relative grid items-center gap-16 lg:grid-cols-[1.05fr_1fr]">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-soft">
            <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
            Build Smarter. Grow Faster. Automate Everything.
          </span>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.08] text-ink sm:text-5xl lg:text-6xl">
            Build and Grow Your Business with AI—Without Figuring Everything Out Yourself.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            AI Business Hub gives you guided business systems, professional resources, practical
            AI tools, and step-by-step learning to help you plan, launch, grow, and automate your
            business.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button size="lg" asChild className="rounded-xl px-7 shadow-glow">
              <Link to="/register">
                Start Free
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="rounded-xl px-7">
              <Link to="/business-systems">Explore the Platform</Link>
            </Button>
          </div>

          {!stats.isLoading && stats.assets > 0 && (
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              {strip.map((s) => (
                <div key={s.label}>
                  <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                    {s.label}
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-semibold text-ink">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="relative animate-rise [animation-delay:120ms]">
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-primary/12 via-sky/10 to-transparent blur-2xl"
          />
          <HeroDashboard />
        </div>
      </div>
    </section>
  );
}