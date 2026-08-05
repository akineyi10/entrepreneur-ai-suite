import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { ArticleCard } from "@/components/resources/ArticleCard";
import {
  resourceArticles,
  resourceCategories,
  categorySlug,
  type ResourceArticle,
} from "@/data/resources";

const BASE = "https://www.aibusinesshubcom.com";

export const Route = createFileRoute("/resources/category/$categorySlug")({
  loader: ({ params }) => {
    const category = resourceCategories.find((c) => categorySlug(c) === params.categorySlug);
    if (!category) throw notFound();
    return {
      category,
      articles: resourceArticles
        .filter((a) => a.category === category)
        .sort((a, b) => b.publishedOn.localeCompare(a.publishedOn)),
    };
  },
  head: ({ params, loaderData }) => {
    const category = loaderData?.category ?? "Resources";
    const url = `${BASE}/resources/category/${params.categorySlug}`;
    const title = `${category} resources — AI Business Hub™`;
    const description = `Guides, frameworks, and prompt breakdowns about ${category.toLowerCase()} for entrepreneurs building with AI.`;
    return {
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
    };
  },
  errorComponent: ({ error }) => (
    <PageShell>
      <div className="container-page py-40 text-center" role="alert">
        <p className="text-muted-foreground">{error.message}</p>
      </div>
    </PageShell>
  ),
  notFoundComponent: () => (
    <PageShell>
      <div className="container-page py-40 text-center">
        <h1 className="text-2xl font-semibold text-ink">Category not found</h1>
        <Button asChild className="mt-6">
          <Link to="/resources" search={{ q: "", kind: "All" }}>Back to resources</Link>
        </Button>
      </div>
    </PageShell>
  ),
  component: CategoryPage,
});

function CategoryPage() {
  const { category, articles } = Route.useLoaderData();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Resources"
        title={`${category} resources`}
        description={`Everything we've published on ${category.toLowerCase()} — written to be applied, not just read.`}
      >
        <Button asChild variant="outline">
          <Link to="/resources" search={{ q: "", kind: "All" }}>All resources</Link>
        </Button>
      </PageHeader>

      <section className="container-page py-14 sm:py-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a: ResourceArticle) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      </section>
    </PageShell>
  );
}
