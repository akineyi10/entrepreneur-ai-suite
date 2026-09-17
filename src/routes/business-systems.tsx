import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { SystemCard } from "@/components/systems/SystemCard";
import { Button } from "@/components/ui/button";
import { systemsQuery } from "@/lib/queries/systems";
import { EmptyState, ErrorState, LoadingCards } from "@/components/state/DataStates";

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
    links: [{ rel: "canonical", href: "https://www.aibusinesshubcom.com/business-systems" }],
  }),
  component: BusinessSystemsPage,
});

function BusinessSystemsPage() {
  const { data: systems = [], isLoading, error, refetch } = useQuery(systemsQuery);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Business Systems"
        title="Guided AI Business Systems"
        description="Each system sequences the exact frameworks, worksheets, prompts, and templates you need to reach one business outcome."
      />
      <section className="container-page py-16 sm:py-20">
        {isLoading ? (
          <LoadingCards count={3} label="Loading business systems" />
        ) : error ? (
          <ErrorState
            description="The business systems didn't load. Please try again."
            onRetry={() => void refetch()}
          />
        ) : systems.length === 0 ? (
          <EmptyState
            title="No business systems published yet"
            description="Guided systems will appear here as soon as they are published."
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            {systems.map((s) => (
              <SystemCard key={s.slug} system={s} />
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Button variant="outline" asChild className="rounded-xl">
            <Link to="/library">Browse every asset in the Vault</Link>
          </Button>
        </div>
      </section>
    </PageShell>
  );
}