import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { productsQuery } from "@/lib/queries/commerce";

export const Route = createFileRoute("/_authenticated/admin/products")({
  component: AdminProducts,
});

function AdminProducts() {
  const { data = [], isLoading, error, refetch } = useQuery(productsQuery);

  if (isLoading) return <LoadingBlock label="Loading products" />;
  if (error) return <ErrorState onRetry={() => void refetch()} />;

  return (
    <section
      aria-labelledby="admin-products"
      className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 id="admin-products" className="font-display text-sm font-semibold text-ink">
            Products
          </h2>
          <p className="text-xs text-muted-foreground">
            {data.length} products · editing is read-only in this release
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="rounded-xl"
          onClick={() =>
            toast.info("Product editor coming soon", {
              description: "Catalogue records are managed in the database for now.",
            })
          }
        >
          New product
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">Product catalogue</caption>
          <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Product</th>
              <th scope="col" className="px-5 py-3 font-medium">Category</th>
              <th scope="col" className="px-5 py-3 font-medium">Access</th>
              <th scope="col" className="px-5 py-3 font-medium">Price</th>
              <th scope="col" className="px-5 py-3 font-medium">Version</th>
              <th scope="col" className="px-5 py-3 font-medium">Assets</th>
              <th scope="col" className="px-5 py-3 font-medium">Link</th>
            </tr>
          </thead>
          <tbody>
            {data.map((p) => (
              <tr key={p.slug} className="border-t border-border">
                <td className="px-5 py-3 font-medium text-ink">{p.title}</td>
                <td className="px-5 py-3 text-muted-foreground">{p.category}</td>
                <td className="px-5 py-3 text-muted-foreground">{p.accessType}</td>
                <td className="px-5 py-3 text-muted-foreground">{p.priceLabel}</td>
                <td className="px-5 py-3 text-muted-foreground">v{p.version}</td>
                <td className="px-5 py-3 text-muted-foreground">{p.assetIds.length}</td>
                <td className="px-5 py-3">
                  <Link
                    to="/store/$slug"
                    params={{ slug: p.slug }}
                    className="text-primary hover:underline"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}