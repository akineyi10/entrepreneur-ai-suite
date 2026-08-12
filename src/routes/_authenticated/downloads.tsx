import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { track } from "@/lib/analytics";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { StatusBadge } from "@/components/vault/StatusBadge";
import { Button } from "@/components/ui/button";
import { assetsQuery } from "@/lib/queries/assets";
import { productsQuery, useDownloads, useEntitlements } from "@/lib/queries/commerce";
import { saveTextFile } from "@/lib/content/save-file";
import { buildAssetFile, buildProductFile } from "@/utils/downloads.functions";

export const Route = createFileRoute("/_authenticated/downloads")({
  validateSearch: (search: Record<string, unknown>): { product: string | undefined } => ({
    product: typeof search["product"] === "string" ? (search["product"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Download Center — AI Business Hub™" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DownloadCenter,
});

function DownloadCenter() {
  const search = Route.useSearch();
  const products = useQuery(productsQuery);
  const assets = useQuery(assetsQuery);
  const { entitlements, isLoading, error } = useEntitlements();
  const { downloads, record } = useDownloads();
  const [pending, setPending] = useState<string | null>(null);

  async function downloadProduct(slug: string, title: string) {
    setPending(slug);
    try {
      const result = await buildProductFile({ data: { productSlug: slug } });
      if (!result.ok) {
        toast.error("Download unavailable", { description: result.reason });
        return;
      }
      saveTextFile(result.filename, result.content);
      track("asset_download", { product: slug, count: result.assetCount });
      toast.success(`${title} downloaded`, {
        description: `${result.assetCount} assets in one Markdown workbook.`,
      });
      void products.refetch();
    } catch (e) {
      toast.error("Download failed", { description: (e as Error).message });
    } finally {
      setPending(null);
    }
  }

  async function downloadAsset(assetId: string, productSlug: string, version: string) {
    setPending(assetId);
    try {
      const result = await buildAssetFile({ data: { assetId } });
      if (!result.ok) {
        toast.error("Download unavailable", { description: result.reason });
        return;
      }
      saveTextFile(result.filename, result.content);
      record.mutate({ assetId, productSlug, version });
      track("asset_download", { asset_id: assetId, product: productSlug });
    } catch (e) {
      toast.error("Download failed", { description: (e as Error).message });
    } finally {
      setPending(null);
    }
  }

  if (isLoading || products.isLoading || assets.isLoading)
    return <LoadingBlock label="Loading your downloads" />;
  if (error || products.error || assets.error)
    return (
      <AppShell title="Download Center" description="Something went wrong.">
        <ErrorState onRetry={() => void products.refetch()} />
      </AppShell>
    );

  const catalogue = products.data ?? [];
  const pool = assets.data ?? [];
  const downloadedAt = new Map(downloads.map((d) => [d.asset_id, d]));

  const groups = entitlements
    .map((e) => catalogue.find((p) => p.slug === e.product_slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .filter((p) => !search.product || p.slug === search.product);

  return (
    <AppShell
      title="Download Center"
      description="Every asset you own, grouped by product, with version and download status."
      actions={
        search.product ? (
          <Button asChild variant="outline" className="rounded-xl">
            <Link to="/downloads" search={{ product: undefined }}>
              Show all products
            </Link>
          </Button>
        ) : undefined
      }
    >
      {groups.length === 0 ? (
        <EmptyState
          title="No downloadable products yet"
          description="Products you own appear here with their downloadable assets."
          action={
            <Button asChild className="rounded-xl">
              <Link to="/store">Browse the store</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {groups.map((product) => {
            const items = product.assetIds
              .map((id) => pool.find((a) => a.id === id))
              .filter((a): a is NonNullable<typeof a> => Boolean(a));
            const done = items.filter((a) => downloadedAt.has(a.id)).length;

            return (
              <section
                key={product.slug}
                aria-labelledby={`downloads-${product.slug}`}
                className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                  <div>
                    <h2
                      id={`downloads-${product.slug}`}
                      className="font-display text-sm font-semibold text-ink"
                    >
                      {product.title}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      v{product.version} · {items.length} assets · {done} downloaded
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-xl"
                    disabled={pending === product.slug}
                    onClick={() => void downloadProduct(product.slug, product.title)}
                  >
                    {pending === product.slug ? (
                      <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    ) : (
                      <Download className="size-4" aria-hidden="true" />
                    )}
                    Download all
                  </Button>
                </div>

                {items.length === 0 ? (
                  <p className="px-5 py-8 text-center text-sm text-muted-foreground">
                    No assets assigned to this product yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-border">
                    {items.map((a) => {
                      const rec = downloadedAt.get(a.id);
                      return (
                        <li
                          key={a.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-[0.7rem] text-muted-foreground">
                              <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono">
                                {a.id}
                              </span>
                              <span className="rounded-md border border-border px-1.5 py-0.5">
                                v{a.version}
                              </span>
                              <StatusBadge status={a.status} />
                              <span>Released {a.updatedAt}</span>
                            </div>
                            <Link
                              to="/vault/$assetId"
                              params={{ assetId: a.id }}
                              className="mt-1 block text-sm font-medium text-ink hover:text-primary"
                            >
                              {a.title}
                            </Link>
                          </div>
                          <div className="flex items-center gap-3">
                            {rec ? (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                                <Check className="size-3.5" aria-hidden="true" />
                                Downloaded {rec.downloaded_at.slice(0, 10)}
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">Not downloaded</span>
                            )}
                            <Button
                              size="sm"
                              className="rounded-xl"
                              disabled={pending === a.id}
                              onClick={() => void downloadAsset(a.id, product.slug, a.version)}
                            >
                              {pending === a.id ? (
                                <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                              ) : (
                                <Download className="size-4" aria-hidden="true" />
                              )}
                              Download
                            </Button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}