import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/AppShell";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { StripeEmbeddedCheckout } from "@/components/StripeEmbeddedCheckout";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { track } from "@/lib/analytics";
import { formatCents, useCart } from "@/lib/queries/cart";
import { getStripeEnvironment, paymentsConfigured } from "@/lib/stripe";
import { validateCoupon } from "@/utils/payments.functions";

export const Route = createFileRoute("/_authenticated/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — AI Business Hub™" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

const STEPS = ["Review", "Discount", "Payment"] as const;

function Steps({ current }: { current: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-3" aria-label="Checkout progress">
      {STEPS.map((label, i) => (
        <li key={label} className="flex items-center gap-2 text-sm">
          <span
            aria-current={i === current ? "step" : undefined}
            className={
              i < current
                ? "flex size-7 items-center justify-center rounded-full bg-success/15 text-success"
                : i === current
                  ? "flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground"
                  : "flex size-7 items-center justify-center rounded-full border border-border text-muted-foreground"
            }
          >
            {i < current ? <Check className="size-4" aria-hidden="true" /> : i + 1}
          </span>
          <span className={i === current ? "font-semibold text-ink" : "text-muted-foreground"}>
            {label}
          </span>
        </li>
      ))}
    </ol>
  );
}

function CheckoutPage() {
  const { user } = useAuth();
  const { lines, subtotalCents, isLoading, error, refetch } = useCart();
  const [step, setStep] = useState(0);
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<{
    code: string;
    description: string;
    percentOff: number | null;
    amountOffCents: number | null;
  } | null>(null);
  const [checking, setChecking] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);

  if (isLoading) return <LoadingBlock label="Preparing checkout" />;

  const configured = paymentsConfigured();

  const discountCents = !applied
    ? 0
    : applied.percentOff
      ? Math.round((subtotalCents * applied.percentOff) / 100)
      : Math.min(applied.amountOffCents ?? 0, subtotalCents);
  const totalCents = Math.max(subtotalCents - discountCents, 0);

  return (
    <AppShell title="Checkout" description="Three quick steps: review, discount, payment.">
      <PaymentTestModeBanner />
      {error ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : lines.length === 0 ? (
        <EmptyState
          title="Nothing to check out"
          description="Your cart is empty. Add a product and come back."
          action={
            <Button asChild className="rounded-xl">
              <Link to="/store">Browse the store</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          <Steps current={step} />

          <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <div className="space-y-6">
              {step === 0 && (
                <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
                  <h2 className="font-display text-lg font-semibold text-ink">Review your order</h2>
                  <ul className="mt-4 divide-y divide-border">
                    {lines.map((l) => (
                      <li key={l.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                        <span className="text-ink">
                          {l.product?.title ?? l.product_slug}{" "}
                          <span className="text-muted-foreground">× {l.quantity}</span>
                        </span>
                        <span className="font-medium text-ink">{formatCents(l.lineCents)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-xs text-muted-foreground">
                    Receipts go to {user?.email ?? "your account email"}.
                  </p>
                  <Button className="mt-5 rounded-xl" onClick={() => setStep(1)}>
                    Continue
                  </Button>
                </section>
              )}

              {step === 1 && (
                <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
                  <h2 className="font-display text-lg font-semibold text-ink">
                    Have a promotion code?
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Enter it here to preview your discount. The promotion code field also stays
                    available on the payment step, where the final discount is applied.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Input
                      aria-label="Promotion code"
                      aria-invalid={codeError ? true : undefined}
                      aria-describedby={codeError ? "promo-error" : undefined}
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase())}
                      placeholder="EARLYACCESS50"
                      className="max-w-xs"
                    />
                    <Button
                      variant="outline"
                      className="rounded-xl"
                      disabled={checking || !code}
                      onClick={async () => {
                        setChecking(true);
                        setCodeError(null);
                        try {
                          const result = await validateCoupon({
                            data: { code, environment: getStripeEnvironment() },
                          });
                          if (result.valid) {
                            setApplied({
                              code: result.code,
                              description: result.description,
                              percentOff: result.percentOff,
                              amountOffCents: result.amountOffCents,
                            });
                            toast.success("Code applied", { description: result.description });
                          } else {
                            setApplied(null);
                            setCodeError(result.reason);
                            toast.error("Code not applied", { description: result.reason });
                          }
                        } catch (e) {
                          setCodeError("We couldn't check that code just now. Please try again.");
                          toast.error("Could not check that code");
                        } finally {
                          setChecking(false);
                        }
                      }}
                    >
                      {checking ? "Checking…" : "Apply"}
                    </Button>
                  </div>
                  {applied && (
                    <p className="mt-3 text-sm text-success">
                      {applied.code} applied — {applied.description}
                    </p>
                  )}
                  {codeError && (
                    <p id="promo-error" role="alert" className="mt-3 text-sm text-destructive">
                      {codeError}
                    </p>
                  )}
                  <div className="mt-5 flex gap-2">
                    <Button variant="ghost" className="rounded-xl" onClick={() => setStep(0)}>
                      Back
                    </Button>
                    <Button
                      className="rounded-xl"
                      onClick={() => {
                        track("checkout_start", { items: lines.length, coupon: applied?.code });
                        setStep(2);
                      }}
                    >
                      Continue to payment
                    </Button>
                  </div>
                </section>
              )}

              {step === 2 &&
                (configured ? (
                  <section aria-label="Secure checkout" className="space-y-3">
                    <h2 className="font-display text-lg font-semibold text-ink">Secure payment</h2>
                    <StripeEmbeddedCheckout
                      intent={{ mode: "cart" }}
                      returnUrl={`${window.location.origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}`}
                    />
                    <p className="text-xs text-muted-foreground">
                      Have a promotion code? Enter it in the payment form
                      {applied ? ` — use ${applied.code}` : ""} and the total updates instantly.
                    </p>
                  </section>
                ) : (
                  <EmptyState
                    title="Payments are not configured for this build"
                    description="Complete go-live in project settings to accept payments."
                  />
                ))}
            </div>

            <aside className="h-fit space-y-4 rounded-2xl border border-border bg-background p-6 shadow-soft">
              <h2 className="font-display text-sm font-semibold text-ink">Summary</h2>
              <dl className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Items</dt>
                  <dd className="font-medium text-ink">{lines.length}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="font-medium text-ink">{formatCents(subtotalCents)}</dd>
                </div>
                {applied && (
                  <>
                    <div className="flex items-center justify-between">
                      <dt className="text-muted-foreground">Promotion code</dt>
                      <dd className="font-medium text-success">{applied.code}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-muted-foreground">Discount</dt>
                      <dd className="font-medium text-success">−{formatCents(discountCents)}</dd>
                    </div>
                  </>
                )}
                <div className="flex items-center justify-between border-t border-border pt-2">
                  <dt className="text-muted-foreground">Total due</dt>
                  <dd className="font-semibold text-ink">{formatCents(totalCents)}</dd>
                </div>
                <p className="text-xs text-muted-foreground">
                  Taxes are calculated by our payment provider at the payment step.
                </p>
              </dl>
              <p className="flex items-start gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                Payment, tax and receipts are handled by our payment provider. Access unlocks
                automatically once payment clears.
              </p>
              <Button asChild variant="outline" className="w-full rounded-xl">
                <Link to="/cart">Back to cart</Link>
              </Button>
            </aside>
          </div>
        </div>
      )}
    </AppShell>
  );
}
