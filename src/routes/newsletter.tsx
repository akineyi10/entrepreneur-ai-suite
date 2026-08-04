import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Mail } from "lucide-react";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { emailSequences } from "@/data/marketing";

const title = "The weekly AI business newsletter — AI Business Hub™";
const description =
  "One practical AI business system every week: a framework, a prompt, and the next step to run it in your business.";

export const Route = createFileRoute("/newsletter")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.aibusinesshubcom.com/newsletter" }],
  }),
  component: NewsletterPage,
});

function NewsletterPage() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const digest = emailSequences.find((s) => s.id === "weekly-digest");

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) return;
    setDone(true);
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Newsletter"
        title="Work smarter every Monday"
        description={description}
      />
      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start">
          <div className="rounded-2xl border border-border bg-background p-6 shadow-soft">
            {done ? (
              <div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-success/12 text-success">
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-display text-xl font-semibold text-ink">You're on the list</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  The next issue lands Monday. Meanwhile, claim a free download to get started.
                </p>
                <Button asChild className="mt-5 rounded-xl">
                  <Link to="/free-kit">Claim the free QuickStart Kit™</Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4">
                <h2 className="font-display text-xl font-semibold text-ink">Subscribe free</h2>
                <div>
                  <label htmlFor="news-email" className="text-sm font-medium text-ink">
                    Email address
                  </label>
                  <Input
                    id="news-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@business.com"
                    className="mt-1.5 rounded-xl"
                  />
                </div>
                <Button type="submit" className="w-full rounded-xl">
                  <Mail className="size-4" aria-hidden="true" />
                  Subscribe
                </Button>
                <p className="text-xs text-muted-foreground">No spam. Unsubscribe anytime.</p>
              </form>
            )}
          </div>
          <div className="rounded-2xl border border-border bg-muted/40 p-6">
            <h2 className="font-display text-lg font-semibold text-ink">What you get</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li>One framework, explained and ready to run.</li>
              <li>One prompt written in the PROMPT+ structure.</li>
              <li>One next step you can finish in under an hour.</li>
            </ul>
            {digest ? (
              <p className="mt-6 text-xs text-muted-foreground">
                Delivery: {digest.steps[0]?.offset}. Goal: {digest.goal}
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </PageShell>
  );
}