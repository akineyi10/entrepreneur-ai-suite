import { useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  resourceArticles,
  resourceKinds,
  resourceCategories,
  categorySlug,
  formatArticleDate,
} from "@/data/resources";
import { ArticleCard } from "@/components/resources/ArticleCard";

const title = "Resources — AI systems guides, frameworks & prompts | AI Business Hub™";
const description =
  "Practical guides, frameworks, and prompt breakdowns for entrepreneurs building with AI. Search the AI Business Hub resource library by topic, format, or category.";
const url = "https://www.aibusinesshubcom.com/resources";

interface ResourceSearch {
  q: string;
  kind: string;
}

export const Route = createFileRoute("/resources/")({
  validateSearch: (search: Record<string, unknown>): ResourceSearch => ({
    q: typeof search['q'] === "string" ? (search['q'] as string) : "",
    kind: typeof search['kind'] === "string" ? (search['kind'] as string) : "All",
  }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "AI Business Hub Resources",
          description,
          url,
          hasPart: resourceArticles.map((a) => ({
            "@type": "Article",
            headline: a.title,
            datePublished: a.publishedOn,
            url: `https://www.aibusinesshubcom.com/resources/${a.slug}`,
          })),
        }),
      },
    ],
  }),
  component: ResourcesIndex,
});

function ResourcesIndex() {
  const { q, kind } = Route.useSearch();
  const navigate = useNavigate({ from: "/resources/" });

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return resourceArticles
      .filter((a) => (kind === "All" ? true : a.kind === kind))
      .filter((a) =>
        !needle
          ? true
          : [a.title, a.excerpt, a.category, ...a.keywords]
              .join(" ")
              .toLowerCase()
              .includes(needle),
      )
      .sort((a, b) => b.publishedOn.localeCompare(a.publishedOn));
  }, [q, kind]);

  const [featured, ...rest] = results;

  return (
    <PageShell>
      <PageHeader
        eyebrow="Resources"
        title="Guides, frameworks, and prompts you can put to work today"
        description="Long-form breakdowns of the systems inside AI Business Hub — written so you can apply them the same afternoon you read them."
      />

      <section className="container-page py-12 sm:py-16">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={q}
              onChange={(e) =>
                navigate({ search: (prev: ResourceSearch) => ({ ...prev, q: e.target.value }), replace: true })
              }
              placeholder="Search resources"
              aria-label="Search resources"
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by format">
            {(["All", ...resourceKinds] as const).map((k) => (
              <Button
                key={k}
                type="button"
                size="sm"
                variant={kind === k ? "default" : "outline"}
                aria-pressed={kind === k}
                onClick={() => navigate({ search: (prev: ResourceSearch) => ({ ...prev, kind: k }), replace: true })}
              >
                {k}
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Categories:</span>
          {resourceCategories.map((c) => (
            <Link
              key={c}
              to="/resources/category/$categorySlug"
              params={{ categorySlug: categorySlug(c) }}
              className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {c}
            </Link>
          ))}
        </div>

        {results.length === 0 ? (
          <p className="mt-12 rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
            No resources match that search yet. Try a different keyword or format.
          </p>
        ) : (
          <>
            {featured && (
              <Link
                to="/resources/$slug"
                params={{ slug: featured.slug }}
                className="mt-10 block rounded-2xl border border-border bg-card p-8 shadow-sm transition-shadow hover:shadow-lg sm:p-10"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{featured.kind}</Badge>
                  <Badge variant="secondary">{featured.category}</Badge>
                  <span className="text-sm text-muted-foreground">
                    {formatArticleDate(featured.publishedOn)} · {featured.readMinutes} min read
                  </span>
                </div>
                <h2 className="mt-4 text-2xl font-semibold leading-snug text-ink sm:text-3xl">
                  {featured.title}
                </h2>
                <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground">
                  {featured.excerpt}
                </p>
                <span className="mt-5 inline-block text-sm font-semibold text-primary">
                  Read the {featured.kind.toLowerCase()}{" "}<span aria-hidden="true">→</span>
                </span>
              </Link>
            )}

            {rest.length > 0 && (
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((a) => (
                  <ArticleCard key={a.slug} article={a} />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </PageShell>
  );
}
