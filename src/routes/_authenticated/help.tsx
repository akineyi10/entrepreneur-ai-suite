import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LifeBuoy, Mail, MessagesSquare, Rocket, Send } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { faqs } from "@/data/success";
import { useFeedback } from "@/lib/queries/success";

const title = "Success Center — AI Business Hub™";
const description =
  "Getting-started guides, frequently asked questions, and a direct line to support when you're stuck.";

export const Route = createFileRoute("/_authenticated/help")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: HelpPage,
});

const feedbackSchema = z.object({
  kind: z.string().trim().min(1).max(40),
  subject: z.string().trim().min(1, "Add a short subject").max(120, "Keep the subject under 120 characters"),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more so we can help")
    .max(2000, "Keep the message under 2000 characters"),
});

const KINDS = [
  { id: "support", label: "Support request" },
  { id: "bug", label: "Report a problem" },
  { id: "idea", label: "Feature idea" },
] as const;

const guides = [
  { title: "Finish onboarding", body: "Set role, goal and level to unlock a personalised roadmap.", to: "/onboarding" as const },
  { title: "Run the 7-Day Journey", body: "One task a day from vision to launch checklist.", to: "/journey" as const },
  { title: "Explore the vault", body: "Every framework, worksheet, prompt and diagram, searchable.", to: "/vault" as const },
  { title: "Ask the Copilot", body: "Describe where you're stuck and get your next action.", to: "/copilot" as const },
];

function HelpPage() {
  const { entries, submit } = useFeedback();
  const [kind, setKind] = useState<string>("support");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = feedbackSchema.safeParse({ kind, subject, message });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    try {
      await submit.mutateAsync(parsed.data);
      setSubject("");
      setMessage("");
      toast.success("Thanks — we've received your message");
    } catch {
      toast.error("We couldn't send that. Please try again.");
    }
  };

  return (
    <AppShell
      title="Success Center"
      description="Guides, answers and support — everything you need to keep moving."
    >
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section
            aria-labelledby="guides-heading"
            className="rounded-2xl border border-border bg-background p-6 shadow-soft"
          >
            <h2 id="guides-heading" className="font-display text-lg font-semibold text-ink">
              Getting started
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {guides.map((g) => (
                <li key={g.title}>
                  <Link
                    to={g.to}
                    className="flex h-full flex-col rounded-2xl border border-border p-4 transition-colors hover:border-primary/40"
                  >
                    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Rocket className="size-4" aria-hidden="true" />
                    </span>
                    <span className="mt-3 font-display text-sm font-semibold text-ink">
                      {g.title}
                    </span>
                    <span className="mt-1 text-sm text-muted-foreground">{g.body}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="faq-heading"
            className="rounded-2xl border border-border bg-background p-6 shadow-soft"
          >
            <h2 id="faq-heading" className="font-display text-lg font-semibold text-ink">
              Frequently asked questions
            </h2>
            <Accordion type="single" collapsible className="mt-3">
              {faqs.map((f) => (
                <AccordionItem key={f.q} value={f.q}>
                  <AccordionTrigger className="text-left text-sm font-medium text-ink">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        </div>

        <div className="space-y-6">
          <section
            aria-labelledby="contact-heading"
            className="rounded-2xl border border-border bg-background p-6 shadow-soft"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <LifeBuoy className="size-4.5" aria-hidden="true" />
              </span>
              <h2 id="contact-heading" className="font-display text-lg font-semibold text-ink">
                Contact support
              </h2>
            </div>
            <form className="mt-5 space-y-4" onSubmit={(e) => void onSubmit(e)} noValidate>
              <div className="space-y-2">
                <Label htmlFor="kind">What's this about?</Label>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Request type">
                  {KINDS.map((k) => (
                    <Button
                      key={k.id}
                      type="button"
                      size="sm"
                      variant={kind === k.id ? "default" : "outline"}
                      className="rounded-xl"
                      aria-pressed={kind === k.id}
                      onClick={() => setKind(k.id)}
                    >
                      {k.label}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  value={subject}
                  maxLength={120}
                  onChange={(e) => setSubject(e.target.value)}
                  aria-invalid={Boolean(errors["subject"])}
                  aria-describedby={errors["subject"] ? "subject-error" : undefined}
                />
                {errors["subject"] ? (
                  <p id="subject-error" role="alert" className="text-sm text-destructive">
                    {errors["subject"]}
                  </p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  rows={6}
                  value={message}
                  maxLength={2000}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-invalid={Boolean(errors["message"])}
                  aria-describedby={errors["message"] ? "message-error" : undefined}
                />
                {errors["message"] ? (
                  <p id="message-error" role="alert" className="text-sm text-destructive">
                    {errors["message"]}
                  </p>
                ) : null}
              </div>
              <Button type="submit" className="w-full rounded-xl" disabled={submit.isPending}>
                <Send className="size-4" aria-hidden="true" />
                {submit.isPending ? "Sending…" : "Send to support"}
              </Button>
            </form>
          </section>

          <section
            aria-labelledby="history-heading"
            className="rounded-2xl border border-border bg-background p-6 shadow-soft"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MessagesSquare className="size-4.5" aria-hidden="true" />
              </span>
              <h2 id="history-heading" className="font-display text-lg font-semibold text-ink">
                Your requests
              </h2>
            </div>
            {entries.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                Nothing submitted yet. We usually reply within one business day.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {entries.map((e) => (
                  <li key={e.id} className="rounded-xl border border-border p-4">
                    <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                      {e.kind} · {e.status} · {new Date(e.created_at).toLocaleDateString()}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-ink">{e.subject}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{e.message}</p>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="size-4" aria-hidden="true" />
              Prefer email? Use the public contact page.
            </p>
          </section>
        </div>
      </div>
    </AppShell>
  );
}