import { Link } from "@tanstack/react-router";
import { ArrowRight, Bot, Layers, Rocket, Sparkles, TrendingUp } from "lucide-react";
import { Section } from "./Section";
import { goals } from "@/data/systems";

const icons = [Rocket, TrendingUp, Bot, Layers, Sparkles];

export function ChooseYourGoal() {
  return (
    <Section
      id="choose-your-goal"
      eyebrow="Choose your goal"
      title="Where do you want to take your business next?"
      description="Pick a goal and we point you at the guided business system built for it."
      muted
    >
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {goals.map((goal, i) => {
          const Icon = icons[i % icons.length]!;
          return (
            <li key={goal.title}>
              <Link
                to="/business-systems"
                hash={goal.system}
                className="group relative flex h-full flex-col rounded-2xl border border-border bg-background p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-4.5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold text-ink">{goal.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {goal.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  View system
                  <ArrowRight
                    className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}