import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Package } from "lucide-react";
import type { Asset } from "@/data/assets";
import { groupRelated } from "@/lib/content/asset-index";
import { productsQuery } from "@/lib/queries/commerce";

/**
 * Relationship engine surface: renders every related family for an asset
 * (frameworks, worksheets, prompts, templates, courses, products).
 */
export function RelatedAssets({ asset, pool }: { asset: Asset; pool: Asset[] }) {
  const products = useQuery(productsQuery);
  const groups = groupRelated(asset, pool);
  const relatedProducts = (products.data ?? []).filter((p) => p.assetIds.includes(asset.id));

  if (groups.length === 0 && relatedProducts.length === 0) return null;

  return (
    <section
      aria-labelledby="related-assets-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <h2 id="related-assets-heading" className="text-lg font-semibold text-ink">
        Related assets
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Linked automatically from the Master Asset Index.
      </p>

      <div className="mt-5 space-y-5">
        {groups.map((group) => (
          <div key={group.key}>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {group.heading}
            </h3>
            <ul className="mt-2 grid gap-2 md:grid-cols-2">
              {group.assets.map((a) => (
                <li key={a.id}>
                  <Link
                    to="/vault/$assetId"
                    params={{ assetId: a.id }}
                    className="flex flex-col rounded-xl border border-border p-3 transition-colors hover:border-primary/40 hover:bg-muted/50"
                  >
                    <span className="font-mono text-[0.7rem] text-muted-foreground">{a.id}</span>
                    <span className="text-sm font-medium text-ink">{a.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {a.type} · v{a.version}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {relatedProducts.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Related products
            </h3>
            <ul className="mt-2 grid gap-2 md:grid-cols-2">
              {relatedProducts.map((p) => (
                <li key={p.slug}>
                  <Link
                    to="/store/$slug"
                    params={{ slug: p.slug }}
                    className="flex flex-col rounded-xl border border-border p-3 transition-colors hover:border-primary/40 hover:bg-muted/50"
                  >
                    <span className="flex items-center gap-1.5 text-[0.7rem] text-muted-foreground">
                      <Package className="size-3.5" aria-hidden="true" />
                      {p.priceLabel}
                    </span>
                    <span className="text-sm font-medium text-ink">{p.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
