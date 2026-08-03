import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/checkout/cancelled")({
  head: () => ({
    meta: [
      { title: "Checkout cancelled — AI Business Hub™" },
      { name: "description", content: "Your checkout was cancelled and no payment was taken." },
      { property: "og:title", content: "Checkout cancelled — AI Business Hub™" },
      { property: "og:description", content: "Your checkout was cancelled and no payment was taken." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutCancelledPage,
});

function CheckoutCancelledPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Checkout"
        title="Checkout cancelled"
        description="No payment was taken. Your basket is still waiting whenever you're ready."
      >
        <Button size="lg" asChild className="rounded-xl px-7">
          <Link to="/store">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to the store
          </Link>
        </Button>
      </PageHeader>
      <div className="container-page py-14 sm:py-20">
        <p className="mx-auto max-w-2xl rounded-2xl border border-border bg-background p-8 text-sm text-muted-foreground shadow-soft">
          If something went wrong during checkout, try again or contact us and we'll help you
          complete your order.
        </p>
      </div>
    </PageShell>
  );
}
