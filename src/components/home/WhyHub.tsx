import { Layers, RefreshCw, ShieldCheck, Users } from "lucide-react";
import { Section } from "./Section";

const reasons = [
  { icon: Layers, title: "Practical Systems", body: "Every resource is built to be used, not just read — structured for action from the first page." },
  { icon: ShieldCheck, title: "Professional Resources", body: "Frameworks, worksheets, and templates designed to a professional standard you can put in front of clients." },
  { icon: Users, title: "Built for Entrepreneurs", body: "Made for founders, creators, professionals, and small teams doing the work themselves." },
  { icon: RefreshCw, title: "Continuously Improving", body: "Libraries are refined and expanded as AI tools and business practices evolve." },
];

export function WhyHub() {
  return (
    <Section
      id="why"
      eyebrow="Why AI Business Hub"
      title="An operating system, not another course"
      description="Built around the way real businesses actually get built: decisions, assets, and repeatable execution."
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {reasons.map((r) => (
          <article
            key={r.title}
            className="flex gap-5 rounded-2xl border border-border bg-card p-7 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
          >
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-success/12 text-success">
              <r.icon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-lg font-semibold text-ink">{r.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.body}</p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}