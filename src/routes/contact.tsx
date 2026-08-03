import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const title = "Contact — AI Business Hub™";
const description =
  "Contact AI Business Hub for questions about the libraries, the Starter System, partnerships, or support. Email info@aibusinesshubcom.com.";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Contact"
        title="Talk to the team"
        description="Questions about the libraries, the Starter System, or working together? Send a note and we will get back to you."
      />

      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <form
            className="rounded-2xl border border-border bg-card p-7 shadow-soft"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
              toast.success("Demo only", {
                description: "Message capture is not connected yet. Email us directly meanwhile.",
              });
            }}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="contact-name">Name</Label>
                <Input id="contact-name" name="name" required autoComplete="name" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contact-email">Email</Label>
                <Input id="contact-email" name="email" type="email" required autoComplete="email" />
              </div>
            </div>
            <div className="mt-5 grid gap-2">
              <Label htmlFor="contact-message">Message</Label>
              <Textarea id="contact-message" name="message" rows={6} required />
            </div>
            <Button type="submit" className="mt-6 rounded-xl px-6">
              Send message
            </Button>
            <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">
              {sent
                ? "Demo confirmation — nothing was sent. Please email info@aibusinesshubcom.com."
                : "This form is a demo and does not deliver messages yet."}
            </p>
          </form>

          <div className="space-y-5">
            <div className="rounded-2xl border border-border bg-card p-7 shadow-soft">
              <h2 className="text-lg font-semibold text-ink">Email us</h2>
              <a
                href="mailto:info@aibusinesshubcom.com"
                className="mt-3 inline-flex items-center gap-2 rounded-md text-sm font-medium text-primary hover:underline"
              >
                <Mail className="size-4" aria-hidden="true" />
                info@aibusinesshubcom.com
              </a>
            </div>
            <div id="privacy" className="scroll-mt-28 rounded-2xl border border-border bg-card p-7 shadow-soft">
              <h2 className="text-lg font-semibold text-ink">Privacy</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                This preview stores nothing on a server. Favorites are kept in your own browser and
                no personal data leaves this device.
              </p>
            </div>
            <div id="terms" className="scroll-mt-28 rounded-2xl border border-border bg-card p-7 shadow-soft">
              <h2 className="text-lg font-semibold text-ink">Terms</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                All content shown in the dashboard and vault is demo data provided for evaluation of
                the platform experience.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}