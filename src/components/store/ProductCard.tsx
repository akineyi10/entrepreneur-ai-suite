import { Link } from "@tanstack/react-router";
import { ArrowRight, Boxes, Check, Layers } from "lucide-react";
import type { Product } from "@/lib/queries/commerce";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const accentClass: Record<string, string> = {
  primary: "from-primary/18 to-primary/5 text-primary",
  sky: "from-sky/20 to-sky/5 text-sky",
  success: "from-success/20 to-success/5 text-success",
};

export function ProductCard({ product, owned = false }: { product: Product; owned?: boolean }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div
        aria-hidden="true"
        className={cn(
          "flex h-32 items-center justify-center bg-gradient-to-br",
          accentClass[product.coverAccent] ?? accentClass["primary"],
        )}
      >
        <Layers className="size-9" />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2 text-[0.7rem]">
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-muted-foreground">
            {product.category}
          </span>
          <span
            className={cn(
              "rounded-md px-1.5 py-0.5 font-medium",
              product.accessType === "Free"
                ? "bg-success/12 text-success"
                : "bg-primary/10 text-primary",
            )}
          >
            {product.accessType}
          </span>
          <span className="rounded-md border border-border px-1.5 py-0.5 text-muted-foreground">
            v{product.version}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-border px-1.5 py-0.5 text-muted-foreground">
            <Boxes className="size-3" aria-hidden="true" />
            {product.assetIds.length} assets
          </span>
          {owned && (
            <span className="inline-flex items-center gap-1 rounded-md bg-success/12 px-1.5 py-0.5 font-medium text-success">
              <Check className="size-3" aria-hidden="true" />
              Owned
            </span>
          )}
        </div>

        <h3 className="mt-3 font-display text-lg font-semibold text-ink">{product.title}</h3>
        <p className="text-xs text-muted-foreground">{product.subtitle}</p>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
          {product.summary}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="font-display text-base font-semibold text-ink">
            {product.accessType === "Free" ? "Free" : product.priceLabel}
          </span>
          <Button asChild size="sm" className="rounded-xl">
            <Link to="/store/$slug" params={{ slug: product.slug }}>
              View details
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}