import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { FileText, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { productsQuery, useEntitlements, useOrders } from "@/lib/queries/commerce";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/orders")({
  head: () => ({
    meta: [
      { title: "Orders & Licenses — AI Business Hub™" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrdersPage,
});

export function OrdersPage() {
  const products = useQuery(productsQuery);
  const { orders, isLoading, error, refetch } = useOrders();
  const { entitlements } = useEntitlements();

  const titleOf = (slug: string) =>
    (products.data ?? []).find((p) => p.slug === slug)?.title ?? slug;

  if (isLoading || products.isLoading) return <LoadingBlock label="Loading your orders" />;
  if (error)
    return (
      <AppShell title="Orders & licenses" description="Something went wrong.">
        <ErrorState onRetry={() => void refetch()} />
      </AppShell>
    );

  return (
    <AppShell
      title="Orders & licenses"
      description="Order history, license status, and entitlements for your account."
    >
      <div className="space-y-8">
        <section
          aria-labelledby="orders-heading"
          className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft"
        >
          <div className="border-b border-border px-5 py-4">
            <h2 id="orders-heading" className="font-display text-sm font-semibold text-ink">
              Order history
            </h2>
          </div>

          {orders.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No orders yet"
                description="Orders appear here after you claim a free product or complete a checkout."
                action={
                  <Button asChild className="rounded-xl">
                    <Link to="/store">Browse the store</Link>
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <caption className="sr-only">Your orders and license keys</caption>
                <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-medium">Order</th>
                    <th scope="col" className="px-5 py-3 font-medium">Product</th>
                    <th scope="col" className="px-5 py-3 font-medium">Date</th>
                    <th scope="col" className="px-5 py-3 font-medium">Amount</th>
                    <th scope="col" className="px-5 py-3 font-medium">Promotion</th>
                    <th scope="col" className="px-5 py-3 font-medium">Status</th>
                    <th scope="col" className="px-5 py-3 font-medium">License</th>
                    <th scope="col" className="px-5 py-3 font-medium">Invoice</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-t border-border">
                      <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                        {o.order_ref}
                      </td>
                      <td className="px-5 py-3 font-medium text-ink">{titleOf(o.product_slug)}</td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {o.created_at.slice(0, 10)}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">{o.amount_label}</td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {o.promotion_code ? (
                          <span className="text-success">
                            {o.promotion_code}
                            {o.discount_cents
                              ? ` (−$${(o.discount_cents / 100).toFixed(2)}${
                                  o.discount_percent ? `, ${o.discount_percent}%` : ""
                                })`
                              : ""}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={cn(
                            "rounded-md px-1.5 py-0.5 text-[0.7rem] font-medium",
                            o.status === "paid"
                              ? "bg-success/12 text-success"
                              : o.status === "complimentary"
                                ? "bg-sky/15 text-sky"
                                : "bg-muted text-muted-foreground",
                          )}
                        >
                          {o.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                        {o.license_key || "—"}
                      </td>
                      <td className="px-5 py-3">
                        {o.invoice_url ? (
                          <a
                            href={o.invoice_url}
                            className="text-primary hover:underline"
                            rel="noreferrer"
                          >
                            View
                          </a>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="rounded-lg"
                            onClick={() =>
                              toast.info("Invoice pending", {
                                description:
                                  "Invoices are issued by the payment provider once one is connected.",
                              })
                            }
                          >
                            <FileText className="size-4" aria-hidden="true" />
                            Placeholder
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section aria-labelledby="entitlements-heading">
          <h2 id="entitlements-heading" className="font-display text-lg font-semibold text-ink">
            Entitlements
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            What your account currently unlocks across the Hub.
          </p>

          {entitlements.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No active entitlements"
                description="Claim the free QuickStart Kit to activate your first entitlement."
                action={
                  <Button asChild className="rounded-xl">
                    <Link to="/free-kit">Get the QuickStart Kit</Link>
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {entitlements.map((e) => (
                <li
                  key={e.product_slug}
                  className="rounded-2xl border border-border bg-background p-5 shadow-soft"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-success/12 px-1.5 py-0.5 text-[0.7rem] font-medium text-success">
                    <ShieldCheck className="size-3" aria-hidden="true" />
                    {e.status}
                  </span>
                  <p className="mt-2 text-sm font-semibold text-ink">{titleOf(e.product_slug)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    v{e.acquired_version} · via {e.source} · since {e.created_at.slice(0, 10)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}