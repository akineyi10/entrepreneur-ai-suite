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
    </PageShell>
  );
}