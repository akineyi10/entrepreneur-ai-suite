import { Compass, GraduationCap, Hammer, LineChart } from "lucide-react";
import { Section } from "./Section";

const steps = [
  { icon: Compass, title: "Discover", body: "Find the system that matches where your business is right now." },
  { icon: GraduationCap, title: "Learn", body: "Work through clear, practical guidance written for real operators." },
  { icon: Hammer, title: "Build", body: "Apply the prompts, worksheets, and templates to your own business." },
  { icon: LineChart, title: "Grow", body: "Track what works, automate the rest, and scale with repeatable systems." },
];

export function HowItWorks() {
  return (
    <Section
      id="how-it-works"
      muted
      eyebrow="How It Works"
      title="Four steps from idea to momentum"
      description="A simple path you can restart for every new offer, product, or growth push."
    >
      <ol className="relative grid gap-6 md:grid-cols-4">
        <li aria-hidden="true" className="absolute inset-x-[12%] top-11 hidden border-t border-dashed border-primary/30 md:block" />
        {steps.map((s, i) => (
          <li key={s.title} className="relative rounded-2xl border border-border bg-card p-6 text-center shadow-soft">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
              <s.icon className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Step {i + 1}
            </p>
            <h3 className="mt-1 text-lg font-semibold text-ink">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}