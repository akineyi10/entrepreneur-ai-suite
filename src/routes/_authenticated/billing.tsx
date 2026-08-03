import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, FileText, Receipt } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { productsQuery, useOrders } from "@/lib/queries/commerce";

export const Route = createFileRoute("/_authenticated/billing")({
  head: () => ({
    meta: [
      { title: "Billing — AI Business Hub™" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BillingPage,
});

function Panel({
  heading,
  icon: Icon,
  children,
}: {
  heading: string;
  icon: typeof Receipt;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
      <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
        <Icon className="size-4 text-primary" aria-hidden="true" />
        {heading}
      </h2>
      <div className="mt-4 text-sm text-muted-foreground">{children}</div>
    </section>
  );
}

function BillingPage() {
  const { profile, user } = useAuth();
  const products = useQuery(productsQuery);
  const { orders, isLoading, error, refetch } = useOrders();

  const titleOf = (slug: string) =>
    (products.data ?? []).find((p) => p.slug === slug)?.title ?? slug;

  const paid = orders.filter((o) => o.status === "paid");

  if (isLoading) return <LoadingBlock label="Loading your billing details" />;

  return (
    <AppShell
      title="Billing"
      description="Purchase history, billing details, and receipts for your account."
      actions={
        <Button asChild variant="outline" className="rounded-xl">
          <Link to="/orders">Orders & licenses</Link>
        </Button>
      }
    >
      {error ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <Panel heading="Payment history" icon={Receipt}>
              {paid.length === 0 ? (
                <EmptyState
                  title="No payments yet"
                  description="Completed purchases and their receipts appear here."
                  action={
                    <Button asChild className="rounded-xl">
                      <Link to="/store">Browse the store</Link>
                    </Button>
                  }
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <caption className="sr-only">Payment history</caption>
                    <thead className="text-xs uppercase tracking-wide text-muted-foreground">
                      <tr>
                        <th scope="col" className="py-2 pr-4 font-medium">Date</th>
                        <th scope="col" className="py-2 pr-4 font-medium">Product</th>
                        <th scope="col" className="py-2 pr-4 font-medium">Amount</th>
                        <th scope="col" className="py-2 pr-4 font-medium">Receipt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paid.map((o) => (
                        <tr key={o.id} className="border-t border-border">
                          <td className="py-3 pr-4 text-muted-foreground">
                            {o.created_at.slice(0, 10)}
                          </td>
                          <td className="py-3 pr-4 font-medium text-ink">
                            {titleOf(o.product_slug)}
                          </td>
                          <td className="py-3 pr-4 text-muted-foreground">{o.amount_label}</td>
                          <td className="py-3 pr-4">
                            {o.invoice_url ? (
                              <a
                                href={o.invoice_url}
                                className="inline-flex items-center gap-1 text-primary underline"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <FileText className="size-3.5" aria-hidden="true" />
                                View
                              </a>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                Emailed at purchase
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <Panel heading="Purchase history" icon={FileText}>
              <p>
                {orders.length} order{orders.length === 1 ? "" : "s"} on record, including free
                products claimed from the store.
              </p>
            </Panel>
          </div>

          <aside className="space-y-6">
            <Panel heading="Billing details" icon={CreditCard}>
              <dl className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <dt>Account email</dt>
                  <dd className="font-medium text-ink">{user?.email ?? "—"}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt>Name</dt>
                  <dd className="font-medium text-ink">{profile?.full_name ?? "—"}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt>Business</dt>
                  <dd className="font-medium text-ink">{profile?.business_name ?? "—"}</dd>
                </div>
              </dl>
              <p className="mt-4 text-xs">
                Card details are never stored by AI Business Hub — they stay with our payment
                provider. A self-service billing portal will appear here once subscriptions launch.
              </p>
            </Panel>
          </aside>
        </div>
      )}
    </AppShell>
  );
}
