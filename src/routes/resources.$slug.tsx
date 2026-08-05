import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArticleCard } from "@/components/resources/ArticleCard";
import {
  findArticle,
  relatedArticles,
  formatArticleDate,
  categorySlug,
  type ResourceArticle,
} from "@/data/resources";

const BASE = "https://www.aibusinesshubcom.com";

export const Route = createFileRoute("/resources/$slug")({
  loader: ({ params }) => {
    const article = findArticle(params.slug);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ params, loaderData }) => {
    const a = loaderData?.article;
    const url = `${BASE}/resources/${params.slug}`;
    if (!a) return { meta: [{ title: "Resource — AI Business Hub™" }] };
    const title = `${a.title} | AI Business Hub™`;
    return {
      meta: [
        { title },
        { name: "description", content: a.excerpt },
        { name: "keywords", content: a.keywords.join(", ") },
        { name: "author", content: a.author },
        { property: "og:title", content: title },
        { property: "og:description", content: a.excerpt },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: a.title,
            description: a.excerpt,
            datePublished: a.publishedOn,
            author: { "@type": "Organization", name: a.author },
            publisher: { "@type": "Organization", name: "AI Business Hub" },
            mainEntityOfPage: url,
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Resources", item: `${BASE}/resources` },
              { "@type": "ListItem", position: 2, name: a.category, item: `${BASE}/resources/category/${categorySlug(a.category)}` },
              { "@type": "ListItem", position: 3, name: a.title, item: url },
            ],
          }),
        },
      ],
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
        <h1 className="text-2xl font-semibold text-ink">Resource not found</h1>
        <Button asChild className="mt-6">
          <Link to="/resources" search={{ q: "", kind: "All" }}>Back to resources</Link>
        </Button>
      </div>
    </PageShell>
  ),
  component: ArticlePage,
});

function ArticlePage() {
  const { article } = Route.useLoaderData();
  const related = relatedArticles(article);

  return (
    <PageShell>
      <article className="container-page max-w-3xl pt-32 pb-16 sm:pt-40">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link to="/resources" search={{ q: "", kind: "All" }} className="hover:text-primary">
            Resources
          </Link>
          <span className="px-2">/</span>
          <Link
            to="/resources/category/$categorySlug"
            params={{ categorySlug: categorySlug(article.category) }}
            className="hover:text-primary"
          >
            {article.category}
          </Link>
        </nav>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Badge>{article.kind}</Badge>
          <Badge variant="secondary">{article.category}</Badge>
        </div>

        <h1 className="mt-4 text-3xl font-semibold leading-tight text-ink sm:text-4xl">
          {article.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{article.excerpt}</p>
        <p className="mt-6 border-t border-border pt-6 text-sm text-muted-foreground">
          By <span className="font-medium text-ink">{article.author}</span>, {article.authorRole} ·{" "}
          <time dateTime={article.publishedOn}>{formatArticleDate(article.publishedOn)}</time> ·{" "}
          {article.readMinutes} min read
        </p>

        <div className="mt-10 space-y-10">
          {article.sections.map((section: ResourceArticle["sections"][number]) => (
            <section key={section.heading}>
              <h2 className="text-xl font-semibold text-ink sm:text-2xl">{section.heading}</h2>
              {section.body.map((p: string) => (
                <p key={p} className="mt-4 text-base leading-relaxed text-muted-foreground">
                  {p}
                </p>
              ))}
              {section.list && (
                <ul className="mt-4 space-y-2">
                  {section.list.map((item: string) => (
                    <li
                      key={item}
                      className="flex gap-3 text-base leading-relaxed text-muted-foreground"
                    >
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <aside className="mt-12 rounded-2xl border border-border bg-card p-8 shadow-sm">
          <h2 className="text-lg font-semibold text-ink">{article.cta.label}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {article.cta.description}
          </p>
          <Button asChild className="mt-5">
            <Link to={article.cta.to}>{article.cta.label}</Link>
          </Button>
        </aside>
      </article>

      {related.length > 0 && (
        <section className="border-t border-border bg-muted/30 py-16">
          <div className="container-page">
            <h2 className="text-2xl font-semibold text-ink">Keep reading</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {related.map((a: ResourceArticle) => (
                <ArticleCard key={a.slug} article={a} />
              ))}
            </div>
          </div>
        </section>
      )}
    </PageShell>
  );
}
