import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { productsQuery } from "@/lib/queries/commerce";
import { useLicenses } from "@/lib/queries/subscriptions";

export const Route = createFileRoute("/_authenticated/licenses")({
  head: () => ({
    meta: [
      { title: "Licences — AI Business Hub™" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LicensesPage,
});

function LicensesPage() {
  const products = useQuery(productsQuery);
  const { data = [], isLoading, error, refetch } = useLicenses();

  if (isLoading) return <LoadingBlock label="Loading your licences" />;

  const titleOf = (slug: string) =>
    (products.data ?? []).find((p) => p.slug === slug)?.title ?? slug;

  return (
    <AppShell
      title="Licences"
      description="Licence keys issued for your purchases, with seat and activation tracking."
    >
      {error ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <EmptyState
          title="No licences yet"
          description="Licence keys are issued automatically when a purchase completes."
          action={
            <Button asChild className="rounded-xl">
              <Link to="/store">Browse the store</Link>
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">Your licence keys</caption>
              <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Product</th>
                  <th scope="col" className="px-5 py-3 font-medium">Licence key</th>
                  <th scope="col" className="px-5 py-3 font-medium">Type</th>
                  <th scope="col" className="px-5 py-3 font-medium">Seats</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                  <th scope="col" className="px-5 py-3 font-medium">Issued</th>
                  <th scope="col" className="px-5 py-3 font-medium">Copy</th>
                </tr>
              </thead>
              <tbody>
                {data.map((l) => (
                  <tr key={l.id} className="border-t border-border">
                    <td className="px-5 py-3 font-medium text-ink">{titleOf(l.product_slug)}</td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                      {l.license_key}
                    </td>
                    <td className="px-5 py-3 capitalize text-muted-foreground">{l.license_type}</td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {l.activations}/{l.seats}
                    </td>
                    <td className="px-5 py-3 capitalize text-muted-foreground">{l.status}</td>
                    <td className="px-5 py-3 text-muted-foreground">{l.issued_at.slice(0, 10)}</td>
                    <td className="px-5 py-3">
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-xl"
                        onClick={() => {
                          void navigator.clipboard.writeText(l.license_key);
                          toast.success("Licence key copied");
                        }}
                      >
                        Copy
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  );
}
