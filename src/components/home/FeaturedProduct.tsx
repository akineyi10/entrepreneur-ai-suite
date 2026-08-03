import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const includes = [
  "Volume 1",
  "Volume 2",
  "Volume 3",
  "100 AI Prompts",
  "25 Worksheets",
  "10 Frameworks",
  "Lifetime Updates (Version 1.x)",
];

export function FeaturedProduct() {
  return (
    <section id="featured-product" className="scroll-mt-24 py-20 sm:py-28">
      <div className="container-page">
        <div className="overflow-hidden rounded-3xl border border-border bg-ink shadow-lift">
          <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-2 lg:items-center lg:p-16">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky">
                Featured Product
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-background sm:text-4xl">
                AI Business Hub Starter System™
              </h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-background/70">
                The complete starting point: three volumes of practical guidance paired with the
                prompts, worksheets, and frameworks you need to plan, launch, and grow with AI.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button size="lg" className="rounded-xl px-7">
                  View Product
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="rounded-xl border-background/25 bg-transparent px-7 text-background hover:bg-background/10 hover:text-background"
                >
                  <a href="#included">See What&apos;s Included</a>
                </Button>
              </div>
            </div>

            <div id="included" className="scroll-mt-28 rounded-2xl bg-background/6 p-6 ring-1 ring-background/12 sm:p-8">
              <h3 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-background/70">
                What&apos;s included
              </h3>
              <ul className="mt-5 space-y-3.5">
                {includes.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-background">
                    <span className="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-success/20 text-success">
                      <Check className="size-3.5" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}