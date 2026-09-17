import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema, useContactMessage } from "@/lib/queries/contact";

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
    links: [{ rel: "canonical", href: "https://www.aibusinesshubcom.com/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const send = useContactMessage();

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const parsed = contactSchema.safeParse({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      message: String(data.get("message") ?? ""),
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    try {
      await send.mutateAsync(parsed.data);
      form.reset();
      setSent(true);
      toast.success("Message sent", {
        description: "Thanks — we'll reply to your email shortly.",
      });
    } catch {
      toast.error("We couldn't send that", {
        description: "Please try again or email info@aibusinesshubcom.com.",
      });
    }
  };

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
            noValidate
            onSubmit={(e) => void onSubmit(e)}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="contact-name">Name</Label>
                <Input
                  id="contact-name"
                  name="name"
                  required
                  maxLength={100}
                  autoComplete="name"
                  aria-invalid={Boolean(errors["name"])}
                  aria-describedby={errors["name"] ? "contact-name-error" : undefined}
                />
                {errors["name"] ? (
                  <p id="contact-name-error" role="alert" className="text-sm text-destructive">
                    {errors["name"]}
                  </p>
                ) : null}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contact-email">Email</Label>
                <Input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  maxLength={255}
                  autoComplete="email"
                  aria-invalid={Boolean(errors["email"])}
                  aria-describedby={errors["email"] ? "contact-email-error" : undefined}
                />
                {errors["email"] ? (
                  <p id="contact-email-error" role="alert" className="text-sm text-destructive">
                    {errors["email"]}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="mt-5 grid gap-2">
              <Label htmlFor="contact-message">Message</Label>
              <Textarea
                id="contact-message"
                name="message"
                rows={6}
                required
                maxLength={2000}
                aria-invalid={Boolean(errors["message"])}
                aria-describedby={errors["message"] ? "contact-message-error" : undefined}
              />
              {errors["message"] ? (
                <p id="contact-message-error" role="alert" className="text-sm text-destructive">
                  {errors["message"]}
                </p>
              ) : null}
            </div>
            <Button type="submit" className="mt-6 rounded-xl px-6" disabled={send.isPending}>
              {send.isPending ? "Sending…" : "Send message"}
            </Button>
            <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">
              {sent
                ? "Thanks — your message is with our team. We usually reply within one business day."
                : "We usually reply within one business day."}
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
                Messages sent through this form are used to respond to your enquiry and provide
                support. Do not include passwords, payment details, or other sensitive information.
              </p>
            </div>
            <div id="terms" className="scroll-mt-28 rounded-2xl border border-border bg-card p-7 shadow-soft">
              <h2 className="text-lg font-semibold text-ink">Terms</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                AI Business Hub resources are provided for education and business planning. They do
                not replace legal, financial, tax, cybersecurity, or regulatory advice. Access to
                premium content remains subject to the membership or purchase terms shown at checkout.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}