import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { formatCents, useCart } from "@/lib/queries/cart";

export const Route = createFileRoute("/_authenticated/cart")({
  head: () => ({
    meta: [
      { title: "Your cart — AI Business Hub™" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const navigate = useNavigate();
  const { lines, subtotalCents, isLoading, error, refetch, setQuantity, remove, clear } = useCart();

  if (isLoading) return <LoadingBlock label="Loading your cart" />;

  return (
    <AppShell title="Your cart" description="Review your items before checking out.">
      {error ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : lines.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Add products from the store and they will wait for you here across devices."
          action={
            <Button asChild className="rounded-xl">
              <Link to="/store">Browse the store</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <ul className="space-y-4">
            {lines.map((line) => (
              <li
                key={line.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-background p-5 shadow-soft"
              >
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-ink">
                    {line.product?.title ?? line.product_slug}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {line.product?.subtitle ?? "Product"} · v{line.product?.version ?? "1.0"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    className="size-9 rounded-xl"
                    aria-label={`Decrease quantity of ${line.product?.title ?? line.product_slug}`}
                    onClick={() => setQuantity.mutate({ id: line.id, quantity: line.quantity - 1 })}
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </Button>
                  <span className="w-8 text-center text-sm font-medium text-ink">
                    {line.quantity}
                  </span>
                  <Button
                    size="icon"
                    variant="outline"
                    className="size-9 rounded-xl"
                    aria-label={`Increase quantity of ${line.product?.title ?? line.product_slug}`}
                    onClick={() => setQuantity.mutate({ id: line.id, quantity: line.quantity + 1 })}
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </Button>
                  <span className="w-24 text-right text-sm font-semibold text-ink">
                    {formatCents(line.lineCents)}
                  </span>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-9 rounded-xl"
                    aria-label={`Remove ${line.product?.title ?? line.product_slug}`}
                    onClick={() => remove.mutate(line.id)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          <aside className="h-fit rounded-2xl border border-border bg-background p-6 shadow-soft">
            <h2 className="font-display text-sm font-semibold text-ink">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="font-medium text-ink">{formatCents(subtotalCents)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Tax</dt>
                <dd className="text-muted-foreground">Calculated at checkout</dd>
              </div>
            </dl>
            <Button
              className="mt-5 w-full rounded-xl"
              onClick={() => void navigate({ to: "/checkout" })}
            >
              <ShoppingCart className="size-4" aria-hidden="true" />
              Checkout
            </Button>
            <Button
              variant="ghost"
              className="mt-2 w-full rounded-xl"
              onClick={() => clear.mutate()}
            >
              Empty cart
            </Button>
          </aside>
        </div>
      )}
    </AppShell>
  );
}
