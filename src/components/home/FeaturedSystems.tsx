import {
  BookOpen,
  ClipboardList,
  LayoutDashboard,
  LayoutTemplate,
  MessageSquareCode,
  Rocket,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "./Section";

const systems = [
  { icon: Rocket, title: "AI Business Launch Kit™", body: "A guided path from idea to launched offer, with every decision, asset, and checklist mapped out." },
  { icon: BookOpen, title: "Framework Library™", body: "Professional business frameworks you can apply immediately to strategy, positioning, and operations." },
  { icon: MessageSquareCode, title: "Prompt Library™", body: "Structured, tested AI prompts organised by business task, so you never start from a blank page." },
  { icon: ClipboardList, title: "Worksheet Library™", body: "Fill-in worksheets that turn thinking into decisions and decisions into an executable plan." },
  { icon: LayoutTemplate, title: "Template Library™", body: "Documents, offers, emails, and content templates ready to adapt to your own business." },
  { icon: LayoutDashboard, title: "Dashboard Library™", body: "Simple tracking dashboards to keep your launch, growth, and automation work visible." },
];

export function FeaturedSystems() {
  return (
    <Section
      id="featured-systems"
      muted
      eyebrow="Featured Systems"
      title="The AI Business Hub library"
      description="Six connected systems that work together as one practical toolkit for building your business."
    >
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {systems.map((s) => (
          <article
            key={s.title}
            className="flex flex-col rounded-2xl border border-border bg-card p-7 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
          >
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-sky text-primary-foreground shadow-soft">
              <s.icon className="size-5.5" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-lg font-semibold text-ink">{s.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            <Button variant="ghost" className="mt-5 self-start px-0 text-primary hover:bg-transparent hover:text-primary/80">
              Learn More
              <span aria-hidden="true">→</span>
              <span className="sr-only"> about {s.title}</span>
            </Button>
          </article>
        ))}
      </div>
    </Section>
  );
}