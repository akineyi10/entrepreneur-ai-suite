import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { ASSET_TYPES } from "@/data/assets";
import { assetsQuery } from "@/lib/queries/assets";

const title = "Library — AI Business Hub™";
const description =
  "Browse the AI Business Hub library: frameworks, worksheets, prompts, diagrams, and templates for planning, launching, growing, and automating a business.";

export const Route = createFileRoute("/library")({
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
  component: LibraryPage,
});

function LibraryPage() {
  const { data: assets = [] } = useQuery(assetsQuery);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Library"
        title="Every system, in one place"
        description="The library is organised by asset type so you can go straight to the resource that matches the work in front of you."
      >
        <Button asChild size="lg" className="rounded-xl px-7">
          <Link to="/vault">Open the Master Asset Vault</Link>
        </Button>
      </PageHeader>

      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ASSET_TYPES.map((type) => {
            const items = assets.filter((a) => a.type === type).slice(0, 3);
            const count = assets.filter((a) => a.type === type).length;
            return (
              <article
                key={type}
                className="rounded-2xl border border-border bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  {count} assets
                </p>
                <h2 className="mt-2 text-lg font-semibold text-ink">{type}s</h2>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  {items.map((a) => (
                    <li key={a.id} className="truncate">
                      {a.title}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/vault"
                  search={{ type }}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-primary hover:underline"
                >
                  Browse {type.toLowerCase()}s
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </PageShell>
  );
}