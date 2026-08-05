import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { formatArticleDate, type ResourceArticle } from "@/data/resources";

export function ArticleCard({ article }: { article: ResourceArticle }) {
  return (
    <Link
      to="/resources/$slug"
      params={{ slug: article.slug }}
      className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-lg"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{article.kind}</Badge>
        <span className="text-xs text-muted-foreground">{article.category}</span>
      </div>
      <h3 className="mt-3 text-lg font-semibold leading-snug text-ink group-hover:text-primary">
        {article.title}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{article.excerpt}</p>
      <p className="mt-4 text-xs text-muted-foreground">
        {formatArticleDate(article.publishedOn)} · {article.readMinutes} min read
      </p>
    </Link>
  );
}
