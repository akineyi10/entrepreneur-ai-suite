import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { PageShell, PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { DEFENSE_MODULES } from "@/lib/defense/config";

export const Route = createFileRoute("/ai-defense")({
  head: () => ({
    meta: [
      { title: "AI Defense — security, compliance and contracting | AI Business Hub" },
      {
        name: "description",
        content:
          "AI Defense is the security, compliance and government contracting vertical inside AI Business Hub: AI risk, threat monitoring, compliance evidence, opportunities, RFP analysis and executive readiness.",
      },
      { property: "og:title", content: "AI Defense — inside AI Business Hub" },
      {
        property: "og:description",
        content:
          "Eight connected capabilities for AI risk, cybersecurity findings, compliance evidence, government opportunities, proposal analysis and executive readiness.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.aibusinesshubcom.com/ai-defense" }],
  }),
  component: AiDefensePage,
});

const DETAIL: Record<string, string> = {
  risk: "Register the AI systems you operate and assess their risks with owners, mitigations and review dates.",
  threats:
    "Track defensive security findings from scans, audits and advisories through to remediation.",
  compliance:
    "Model the frameworks and controls you work to, record gaps, and assign remediation owners.",
  evidence:
    "Store the documents that back up each control or risk, with versions, review dates and verification status.",
  opportunities:
    "Capture government solicitations with agency, NAICS, set-aside, deadline and your own fit assessment.",
  rfp: "Turn a solicitation into a requirement matrix, evaluation factors, key dates and a proposal outline.",
  intel:
    "Keep advisories, vulnerability notices and policy changes with the defensive actions you took.",
  executive:
    "A readiness roll-up across the other seven capabilities, with the basis of every score shown.",
};

function AiDefensePage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Inside AI Business Hub"
        title="AI Defense"
        description="Security, compliance, government contracting intelligence, proposal analysis, mission and threat intelligence, and executive readiness — as one connected workspace in your AI Business Hub account."
      />

      <section className="container-page pb-16">
        <div className="rounded-2xl border border-border bg-muted/40 p-6">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-xl font-semibold text-ink">
            One workspace, eight capabilities
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            AI Defense keeps your records in a single organization workspace: only people you invite
            can see them. Nothing is scored or claimed on your behalf — every number shown in the
            product states the records it came from, and machine-generated analysis stays marked
            until a person reviews it. No external procurement or intelligence feed is connected
            unless you configure one.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild className="rounded-xl">
              <Link to="/defense">Open AI Defense</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-xl">
              <Link to="/register">Create an account</Link>
            </Button>
          </div>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DEFENSE_MODULES.map((module) => (
            <li
              key={module.slug}
              className="rounded-2xl border border-border bg-background p-5"
            >
              <h3 className="text-sm font-semibold text-ink">{module.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {DETAIL[module.slug]}
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-8 max-w-3xl text-xs leading-relaxed text-muted-foreground">
          AI Defense is a defensive capability. It supports monitoring, compliance evidence and
          proposal work only; it does not provide offensive cyber tooling. It does not represent any
          certification, accreditation or endorsement.
        </p>
      </section>
    </PageShell>
  );
}
