import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { RichContent } from "@/components/vault/RichContent";
import { difficultyOf, estimatedTime } from "@/data/asset-meta";
import { ASSET_TYPE_LABELS, type Asset } from "@/data/assets";
import { fetchPublicAsset, fetchPublicAssets } from "@/lib/queries/public-assets";
import { useAuth } from "@/hooks/use-auth";

const BASE = "https://www.aibusinesshubcom.com";

export const Route = createFileRoute("/library/$assetId")({
  loader: async ({ params }) => {
    const asset = await fetchPublicAsset(params.assetId);
    if (!asset) throw notFound();
    const related = await fetchPublicAssets((asset.related ?? []).slice(0, 6));
    return { asset, related };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Asset not found — AI Business Hub™" }, { name: "robots", content: "noindex" }],
      };
    }
    const a = loaderData.asset;
    const base = a.seoTitle || a.title;
    const title = /ai business hub/i.test(base) ? base : `${base} — AI Business Hub™`;
    const description = (a.seoDescription || a.summary || a.subtitle).slice(0, 158);
    const url = `${BASE}/library/${params.assetId}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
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
            description,
            url,
            articleSection: a.category,
            datePublished: a.publishedAt ?? a.createdAt,
            dateModified: a.updatedAt,
            publisher: { "@type": "Organization", name: "AI Business Hub" },
          }),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <PageShell>
      <section className="container-page py-32">
        <h1 className="font-display text-3xl font-semibold text-ink">Asset not found</h1>
        <p className="mt-3 text-muted-foreground">That asset ID is not in the public library.</p>
        <Button asChild className="mt-6 rounded-xl">
          <Link to="/library">Back to the library</Link>
        </Button>
      </section>
    </PageShell>
  ),
  component: PublicAssetPage,
});

function Block({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      <h2 className="text-lg font-semibold text-ink">{heading}</h2>
      <div className="mt-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function PublicAssetPage() {
  const { asset, related } = Route.useLoaderData() as { asset: Asset; related: Asset[] };
  const { session } = useAuth();

  return (
    <PageShell>
      <article className="container-page pt-32 pb-20 sm:pt-40">
        <Link
          to="/library"
          className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to the library
        </Link>

        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          {ASSET_TYPE_LABELS[asset.type] ?? asset.type} · {asset.category}
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
          {asset.title}
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">
          {asset.subtitle}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-md bg-muted px-2 py-1 font-mono">{asset.id}</span>
          <span className="rounded-md border border-border px-2 py-1">v{asset.version}</span>
          <span className="rounded-md border border-border px-2 py-1">
            {difficultyOf(asset)} · {estimatedTime(asset)}
          </span>
          <span>Updated {asset.updatedAt}</span>
        </div>

        {session && (
          <p className="mt-5 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm text-muted-foreground">
            You are signed in —{" "}
            <Link
              to="/vault/$assetId"
              params={{ assetId: asset.id }}
              className="font-semibold text-primary hover:underline"
            >
              open the full version in the vault
            </Link>
            .
          </p>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <Block heading="Overview">
              <RichContent source={asset.description || asset.summary} />
            </Block>
            <Block heading="Purpose">
              <p>{asset.purpose}</p>
            </Block>
            <Block heading="Why it matters">
              <p>{asset.whyItMatters}</p>
            </Block>

            <section className="rounded-2xl border border-primary/30 bg-primary/5 p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
                <Lock className="size-4 text-primary" aria-hidden="true" />
                Unlock the full playbook
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                The step-by-step instructions, AI companion prompt, worked example, common mistakes
                and downloadable files are available to members.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild className="rounded-xl">
                  <Link to="/register">Create a free account</Link>
                </Button>
                <Button asChild variant="outline" className="rounded-xl">
                  <Link to="/login">Sign in</Link>
                </Button>
                <Button asChild variant="ghost" className="rounded-xl">
                  <Link to="/pricing">See pricing</Link>
                </Button>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <Block heading="When to use it">
              <p>{asset.whenToUse}</p>
            </Block>

            {asset.tags.length > 0 && (
              <Block heading="Tags">
                <ul className="flex flex-wrap gap-2">
                  {asset.tags.map((t) => (
                    <li
                      key={t}
                      className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </Block>
            )}

            {related.length > 0 && (
              <Block heading="Related assets">
                <ul className="space-y-3">
                  {related.map((r) => (
                    <li key={r.id}>
                      <Link
                        to="/library/$assetId"
                        params={{ assetId: r.id }}
                        className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                      >
                        {r.title}
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                      <p className="text-xs text-muted-foreground">{r.category}</p>
                    </li>
                  ))}
                </ul>
              </Block>
            )}

            <Block heading="Browse more">
              <Link
                to="/library"
                search={{ category: asset.category }}
                className="font-medium text-primary hover:underline"
              >
                All {asset.category} assets
              </Link>
            </Block>
          </div>
        </div>
      </article>
    </PageShell>
  );
}
