import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Bot, Check, CreditCard, GraduationCap, Headphones, Layers3, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { businessSystems } from "@/data/systems";
import { plansQuery } from "@/lib/queries/subscriptions";
import { formatCents } from "@/lib/queries/cart";
import { BusinessLifecycle } from "@/components/shared/BusinessLifecycle";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Section } from "./Section";

const workflow = [
  "Choose Your Goal",
  "Follow a Business System",
  "Use Proven Resources",
  "Work with AI",
  "Take Action",
  "Track Your Progress",
];

const resources = ["Frameworks", "Worksheets", "AI Prompts", "Templates", "Business Systems", "Dashboards"];

export function HowThePlatformWorks() {
  return (
    <Section eyebrow="One clear path" title="How AI Business Hub Works" description="You choose the outcome. The platform sequences the system, resources and support needed to reach it.">
      <ol className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
        {workflow.map((label, index) => (
          <li key={label} className="relative border-t-2 border-primary pt-4">
            <span className="text-xs font-semibold text-primary">0{index + 1}</span>
            <p className="mt-2 text-sm font-semibold text-ink">{label}</p>
            {index < workflow.length - 1 && <ArrowRight className="absolute -right-2 top-4 hidden size-4 text-muted-foreground lg:block" aria-hidden="true" />}
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function ResourceEcosystem() {
  return (
    <Section muted eyebrow="Connected resources" title="Everything You Need to Execute" description="No disconnected downloads. Each resource supports a step in a Business System and a real business outcome.">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <BusinessLifecycle />
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
          {resources.map((resource) => <div key={resource} className="bg-background p-5 text-center text-sm font-semibold text-ink">{resource}</div>)}
        </div>
      </div>
      <div className="mt-8 text-center"><Button asChild variant="outline"><Link to="/library">Explore the Vault</Link></Button></div>
    </Section>
  );
}

export function RealWorkflow() {
  const system = businessSystems[0];
  if (!system) return null;
  return (
    <Section eyebrow="See the system in action" title="Launching a Business" description="A guided route from idea to launch, using real resources already inside AI Business Hub.">
      <div className="overflow-hidden rounded-2xl border border-border bg-background">
        <div className="border-b border-border p-6 sm:flex sm:items-end sm:justify-between">
          <div><p className="text-sm font-semibold text-primary">Outcome</p><p className="mt-1 text-xl font-semibold text-ink">{system.outcome}</p></div>
          <Button asChild className="mt-4 sm:mt-0"><Link to="/business-systems" hash={system.slug}>Start this system<ArrowRight className="size-4" aria-hidden="true" /></Link></Button>
        </div>
        <ol className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {system.steps.map((step, index) => (
            <li key={step.assetId} className="bg-background p-5">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Step {index + 1} · {step.assetId}</p>
              <p className="mt-2 text-sm font-semibold text-ink">{step.label}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

export function IntelligenceAndLearning() {
  return (
    <Section muted eyebrow="Guidance and learning" title="Support at the Moment You Need It">
      <div className="grid gap-8 lg:grid-cols-2">
        <article className="border-l-2 border-primary pl-6">
          <Bot className="size-6 text-primary" aria-hidden="true" />
          <h3 className="mt-4 text-2xl font-semibold text-ink">AI Guidance When You Need It</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">AI Copilot helps you understand resources, develop ideas, solve business problems and choose your next action using your goals and progress.</p>
          <Button asChild className="mt-6"><Link to="/copilot">Explore AI Copilot</Link></Button>
        </article>
        <article className="border-l-2 border-sky pl-6">
          <GraduationCap className="size-6 text-sky" aria-hidden="true" />
          <h3 className="mt-4 text-2xl font-semibold text-ink">Learn, Then Put It to Work</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">The Academy is the learning layer: structured courses, guided learning, practical lessons and progress tracking connected to your business work.</p>
          <Button asChild variant="outline" className="mt-6"><Link to="/academy">Explore the Academy</Link></Button>
        </article>
      </div>
    </Section>
  );
}

export function MembershipPreview() {
  const plans = useQuery(plansQuery);
  return (
    <Section eyebrow="Membership" title="Start Free. Upgrade When You Need More." description="Membership unlocks the platform. Store products remain optional add-ons, not the starting point.">
      {plans.isLoading ? <LoadingBlock label="Loading membership options" /> : plans.error ? <ErrorState onRetry={() => void plans.refetch()} /> : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {(plans.data ?? []).map((plan) => (
            <article key={plan.tier} className="flex flex-col border-t-2 border-border bg-background pt-5">
              <h3 className="text-lg font-semibold text-ink">{plan.name}</h3><p className="mt-1 text-sm text-muted-foreground">{plan.tagline}</p>
              <p className="mt-4 text-2xl font-semibold text-ink">{plan.priceCents === 0 ? "Free" : formatCents(plan.priceCents)}{plan.priceCents > 0 && <span className="text-sm font-normal text-muted-foreground">/{plan.recurringInterval ?? "month"}</span>}</p>
              <ul className="mt-4 flex-1 space-y-2">{plan.features.slice(0, 3).map((feature) => <li key={feature} className="flex gap-2 text-sm text-muted-foreground"><Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />{feature}</li>)}</ul>
            </article>
          ))}
        </div>
      )}
      <div className="mt-8 text-center"><Button asChild><Link to="/pricing">Compare membership</Link></Button></div>
    </Section>
  );
}

export function TrustAndFinalCta() {
  const trust = [
    { icon: Layers3, title: "Built for practical action", text: "Resources are organized around outcomes, not feature lists." },
    { icon: ShieldCheck, title: "Responsible AI", text: "Important AI-generated information should be verified before high-impact decisions." },
    { icon: CreditCard, title: "Secure payments", text: "Payments are processed through established payment infrastructure." },
    { icon: Headphones, title: "Human support", text: "Questions can be sent directly to the AI Business Hub team." },
  ];
  return (
    <>
      <Section muted eyebrow="Built on trust" title="A Practical Platform for Real Business Work">
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">{trust.map((item) => <li key={item.title}><item.icon className="size-5 text-primary" aria-hidden="true" /><h3 className="mt-3 text-sm font-semibold text-ink">{item.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p></li>)}</ul>
      </Section>
      <section className="bg-ink py-20 text-center sm:py-24"><div className="container-page"><BookOpen className="mx-auto size-7 text-sky" aria-hidden="true" /><h2 className="mt-5 text-3xl font-semibold text-background sm:text-4xl">Ready to Build Smarter?</h2><p className="mt-4 text-background/75">Turn your ideas into structured action with AI Business Hub.</p><Button asChild variant="secondary" size="lg" className="mt-7"><Link to="/register">Create Your Free Account<ArrowRight className="size-4" aria-hidden="true" /></Link></Button><p className="mt-8 text-sm font-semibold text-background">Build Smarter. Grow Faster. Automate Everything.</p></div></section>
    </>
  );
}