import { Bot, Rocket, Target, TrendingUp } from "lucide-react";
import { Section } from "./Section";

const outcomes = [
  { icon: Target, title: "Plan", body: "Clarify your offer, audience, and business model with structured AI-assisted planning frameworks." },
  { icon: Rocket, title: "Launch", body: "Move from idea to live offer with step-by-step launch kits, checklists, and ready-made templates." },
  { icon: TrendingUp, title: "Grow", body: "Build repeatable marketing, content, and sales systems that compound instead of burning you out." },
  { icon: Bot, title: "Automate", body: "Turn manual work into reliable AI workflows so your business runs without constant attention." },
];

export function Outcomes() {
  return (
    <Section
      id="outcomes"
      eyebrow="Business Outcomes"
      title="Systems for every stage of your business"
      description="Four outcomes, one operating system. Each library maps directly to the work in front of you."
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {outcomes.map((o) => (
          <article
            key={o.title}
            className="group rounded-2xl border border-border bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
          >
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <o.icon className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-lg font-semibold text-ink">{o.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{o.body}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}