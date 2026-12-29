import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";

const title = "About — AI Business Hub™";
const description =
  "AI Business Hub builds practical AI systems for entrepreneurs, professionals, creators, and small businesses: frameworks, prompts, worksheets, and templates made to be used.";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.aibusinesshubcom.com/about" }],
  }),
  component: AboutPage,
});

const principles = [
  {
    title: "Practical over theoretical",
    body: "Every asset ends in an action: a decision made, a document written, or a workflow running.",
  },
  {
    title: "Systems over tips",
    body: "Isolated tactics fade. Structured systems can be repeated across every new offer and campaign.",
  },
  {
    title: "Professional standard",
    body: "Resources are written and designed so you can put them in front of a client without editing them first.",
  },
  {
    title: "Continuously improving",
    body: "Libraries are versioned and expanded as AI tools and business practices change.",
  },
];

function AboutPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="About"
        title="An operating system for AI-era businesses"
        description="AI Business Hub exists to help entrepreneurs, professionals, creators, and small businesses build, launch, grow, and scale using practical AI systems rather than scattered advice."
      />

      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="text-2xl font-semibold text-ink sm:text-3xl">Our mission</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Most business owners do not need more information about AI. They need a structure that
              tells them what to do next, what to write, and how to know whether it worked. We build
              that structure and keep it maintained.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Build Smarter. Grow Faster. Automate Everything. That is the standard every framework,
              worksheet, prompt, and template in the hub is measured against.
            </p>
            <Button asChild className="mt-7 rounded-xl px-6">
              <Link to="/contact">Get in touch</Link>
            </Button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {principles.map((p) => (
              <article key={p.title} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                <h3 className="text-base font-semibold text-ink">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-brand-soft/40">
        <div className="container-page py-16 sm:py-20">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Meet the Founder
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-ink sm:text-3xl">
              Olatunde Akindunmade — Founder, AI Business Hub™
            </h2>
            {/* NOTE (owner): add Olatunde's photo here — the cream Eloria
                sweatshirt photo or a clean headshot — beside this section. */}
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              AI Business Hub started with a simple frustration: starting and growing a business
              meant hunting through scattered advice, expensive courses, and tools that never
              talked to each other.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              So we built the thing that was missing — one operating system for your business.
              Guided systems to start, grow, automate, and scale. A vault of frameworks,
              worksheets, and AI prompts you can use the same day. And an Academy that teaches by
              doing, not by theory.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Olatunde also runs E10 LLC and the Eloria luxury streetwear brand, and creates daily
              faith and growth content — AI Business Hub is where the business systems behind
              those ventures are shared with other founders.
            </p>
            <p className="mt-4 text-base font-medium leading-relaxed text-ink">
              The belief behind everything here: the power to create tomorrow is right in our
              hands. We just need the right systems.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild className="rounded-xl px-6">
                <Link to="/free-kit">Start with the free QuickStart Kit</Link>
              </Button>
              <Button asChild variant="outline" className="rounded-xl px-6">
                <Link to="/products">Explore the Starter System™</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}