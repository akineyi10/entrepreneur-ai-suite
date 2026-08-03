import { Link } from "@tanstack/react-router";
import { Boxes, Compass } from "lucide-react";
import type { Asset } from "@/data/assets";
import type { CollectionRecord } from "@/lib/queries/content";
import type { BusinessSystem } from "@/data/systems";

export function RelatedContent({
  asset,
  collections,
  systems,
}: {
  asset: Asset;
  collections: CollectionRecord[];
  systems: BusinessSystem[];
}) {
  const inCollections = collections.filter((c) => c.assetIds.includes(asset.id));
  const inSystems = systems.filter((s) => s.steps.some((step) => step.assetId === asset.id));

  if (inCollections.length === 0 && inSystems.length === 0) return null;

  return (
    <section
      aria-labelledby="related-content-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <h2 id="related-content-heading" className="text-lg font-semibold text-ink">
        Related content
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Collections, products, and business systems that include this asset.
      </p>

      <ul className="mt-5 grid gap-3 md:grid-cols-2">
        {inCollections.map((c) => (
          <li key={c.slug}>
            <Link
              to="/collections/$slug"
              params={{ slug: c.slug }}
              className="flex h-full flex-col rounded-xl border border-border p-4 transition-colors hover:border-primary/40 hover:bg-muted/50"
            >
              <span className="flex items-center gap-2 text-[0.7rem] text-muted-foreground">
                <Boxes className="size-3.5" aria-hidden="true" />
                {c.kind}
                <span>· {c.assetIds.length} assets</span>
              </span>
              <span className="mt-2 text-sm font-semibold text-ink">{c.title}</span>
              <span className="mt-1 line-clamp-2 text-xs text-muted-foreground">{c.summary}</span>
            </Link>
          </li>
        ))}
        {inSystems.map((s) => (
          <li key={s.slug}>
            <Link
              to="/business-systems"
              className="flex h-full flex-col rounded-xl border border-border p-4 transition-colors hover:border-primary/40 hover:bg-muted/50"
            >
              <span className="flex items-center gap-2 text-[0.7rem] text-muted-foreground">
                <Compass className="size-3.5" aria-hidden="true" />
                Business system
                <span>· {s.difficulty}</span>
              </span>
              <span className="mt-2 text-sm font-semibold text-ink">{s.title}</span>
              <span className="mt-1 line-clamp-2 text-xs text-muted-foreground">{s.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}