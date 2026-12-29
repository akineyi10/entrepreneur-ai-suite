import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";

const title = "Products — AI Business Hub Starter System™";
const description =
  "The AI Business Hub Starter System™: three volumes, 100 AI prompts, 25 worksheets, 10 frameworks, and free Version 1.x updates.";

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.aibusinesshubcom.com/products" }],
  }),
  component: ProductsPage,
});

const volumes = [
  {
    label: "Volume 1",
    title: "Foundation & Strategy",
    body: "Position the business, define the offer, and choose where AI actually belongs in your operation.",
    items: ["10 core frameworks", "Business model worksheets", "Positioning and offer templates"],
  },
  {
    label: "Volume 2",
    title: "AI Prompt Library",
    body: "100 structured prompts across strategy, marketing, sales, content, operations, and automation.",
    items: ["100 AI prompts", "Prompt engineering patterns", "Reusable prompt templates"],
  },
  {
    label: "Volume 3",
    title: "Marketing & Growth System",
    body: "Turn the plan into repeatable execution with content, launch, and automation systems.",
    items: ["Launch checklists", "Content and campaign worksheets", "Automation diagrams"],
  },
];

export function ProductsPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Featured Product"
        title="AI Business Hub Starter System™"
        description="A complete starter system for entrepreneurs: three volumes covering strategy, prompts, and growth, with lifetime access to Version 1.x updates."
      >
        <Button size="lg" asChild className="rounded-xl px-7">
          <Link to="/register">Start Free</Link>
        </Button>
        <Button size="lg" variant="outline" asChild className="rounded-xl px-7">
          <Link to="/library">Preview the Vault</Link>
        </Button>
      </PageHeader>

      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-5 lg:grid-cols-3">
          {volumes.map((v) => (
            <article key={v.label} className="rounded-2xl border border-border bg-card p-7 shadow-soft">
              <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                {v.label}
              </span>
              <h2 className="mt-4 text-lg font-semibold text-ink">{v.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.body}</p>
              <ul className="mt-5 space-y-2.5">
                {v.items.map((i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                    {i}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-10 grid gap-4 rounded-2xl border border-border bg-brand-soft/60 p-8 sm:grid-cols-4">
          {[
            ["100", "AI Prompts"],
            ["25", "Worksheets"],
            ["10", "Frameworks"],
            ["Lifetime", "Updates (v1.x)"],
          ].map(([value, label]) => (
            <div key={label}>
              <p className="font-display text-3xl font-semibold text-ink">{value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}