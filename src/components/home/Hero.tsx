import { ArrowRight, BookOpen, ClipboardList, LayoutTemplate, MessageSquareCode } from "lucide-react";
import { Button } from "@/components/ui/button";

const cards = [
  { icon: BookOpen, label: "Frameworks", meta: "10 systems", tone: "text-primary bg-primary/10" },
  { icon: MessageSquareCode, label: "Prompts", meta: "100 prompts", tone: "text-sky bg-sky/15" },
  { icon: ClipboardList, label: "Worksheets", meta: "25 worksheets", tone: "text-success bg-success/12" },
  { icon: LayoutTemplate, label: "Templates", meta: "Ready to use", tone: "text-ink bg-ink/8" },
];

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 h-[36rem] bg-[radial-gradient(60%_60%_at_50%_0%,var(--brand-soft),transparent_70%)]"
      />
      <div className="container-page relative grid items-center gap-16 lg:grid-cols-[1.05fr_1fr]">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-soft">
            <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
            Work Smarter. Build Faster. Grow with AI.
          </span>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.08] text-ink sm:text-5xl lg:text-6xl">
            Build a Smarter Business with AI
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Everything entrepreneurs need to plan, launch, grow, and scale a business using
            practical AI systems, professional frameworks, worksheets, templates, and AI prompt
            libraries.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button size="lg" className="rounded-xl px-7 shadow-glow">
              Start Free
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
            <Button size="lg" variant="outline" asChild className="rounded-xl px-7">
              <a href="#featured-systems">Explore Library</a>
            </Button>
          </div>
        </div>

        <div className="relative animate-rise [animation-delay:120ms]">
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-primary/12 via-sky/10 to-transparent blur-2xl"
          />
          <div
            role="img"
            aria-label="Illustration of the AI Business Hub dashboard with framework, prompt, worksheet and template libraries"
            className="relative rounded-3xl border border-border bg-card p-5 shadow-lift"
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <p className="font-display text-sm font-semibold text-ink">Your AI Workspace</p>
                <p className="text-xs text-muted-foreground">4 libraries active</p>
              </div>
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-muted" />
                <span className="size-2.5 rounded-full bg-sky/50" />
                <span className="size-2.5 rounded-full bg-primary/60" />
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {cards.map((c) => (
                <div
                  key={c.label}
                  className="rounded-2xl border border-border bg-background p-4 shadow-soft transition-transform duration-300 hover:-translate-y-1"
                >
                  <span className={`inline-flex size-9 items-center justify-center rounded-xl ${c.tone}`}>
                    <c.icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <p className="mt-3 font-display text-sm font-semibold text-ink">{c.label}</p>
                  <p className="text-xs text-muted-foreground">{c.meta}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl bg-ink p-4">
              <p className="text-xs font-medium text-background/70">Current focus</p>
              <p className="mt-1 font-display text-sm font-semibold text-background">
                Launch plan · Week 1
              </p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-background/20">
                <div className="h-full w-2/3 rounded-full bg-sky" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}