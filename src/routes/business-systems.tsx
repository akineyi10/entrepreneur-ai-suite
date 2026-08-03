import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { Section } from "@/components/home/Section";
import { SystemCard } from "@/components/systems/SystemCard";
import { Button } from "@/components/ui/button";
import { businessSystems } from "@/data/systems";

const title = "Business Systems — AI Business Hub™";
const description =
  "Guided AI business systems for starting a business, growing revenue, and automating your work — each with frameworks, worksheets, prompts, and templates.";

export const Route = createFileRoute("/business-systems")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BusinessSystemsPage,
});

function BusinessSystemsPage() {
  return (
    <PageShell>
      <Section
        eyebrow="Business Systems"
        title="Guided systems, not just resources"
        description="Each system sequences the exact frameworks, worksheets, prompts, and templates you need to reach one business outcome."
        className="pt-32"
      >
        <p className="mx-auto mb-10 flex w-fit items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
          <span className="size-1.5 rounded-full bg-sky" aria-hidden="true" />
          Demo data — progress is illustrative only
        </p>
        <div className="grid gap-6 lg:grid-cols-3">
          {businessSystems.map((s) => (
            <SystemCard key={s.slug} system={s} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button variant="outline" asChild className="rounded-xl">
            <Link to="/vault">Browse every asset in the Vault</Link>
          </Button>
        </div>
      </Section>
    </PageShell>
  );
}