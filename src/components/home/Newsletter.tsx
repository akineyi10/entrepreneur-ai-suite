import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  }

  return (
    <section id="newsletter" className="scroll-mt-24 py-20 sm:py-28">
      <div className="container-page">
        <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-brand-soft/70 px-6 py-14 text-center shadow-soft sm:px-14">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
            <Mail className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-6 text-3xl font-semibold text-ink sm:text-4xl">
            Join the AI Business Hub Community
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            Get practical AI systems, new frameworks, and prompt drops in your inbox — plus the free
            starter pack.
          </p>
          <p className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-sky" aria-hidden="true" />
            Preview only — email delivery is connected in a later release
          </p>

          <div aria-live="polite" className="mt-8">
            {submitted ? (
              <div className="mx-auto max-w-lg rounded-2xl border border-success/25 bg-success/10 px-6 py-6">
                <p className="inline-flex items-center gap-2.5 text-sm font-semibold text-success">
                  <CheckCircle2 className="size-4.5" aria-hidden="true" />
                  Thanks — you&apos;re on the preview list.
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Email delivery goes live in a later release — claim the AI Business QuickStart
                  Kit™ now and it lands straight in your library.
                </p>
                <Button asChild size="lg" className="mt-5 rounded-xl">
                  <Link to="/free-kit">Claim the free QuickStart Kit</Link>
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setEmail("");
                  }}
                  className="mt-4 block w-full rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Use a different email
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mx-auto flex max-w-lg flex-col gap-3 sm:flex-row">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <Input
                  id="newsletter-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 flex-1 rounded-xl border-border bg-background"
                />
                <Button type="submit" size="lg" className="h-12 rounded-xl px-6">
                  Get Free Starter Pack
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}