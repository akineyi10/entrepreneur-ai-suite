import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, PageShell } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";

const title = "Responsible AI — AI Business Hub";
const description = "How AI Business Hub supports careful, transparent and human-reviewed use of AI in business decisions.";
const url = "https://www.aibusinesshubcom.com/responsible-ai";

export const Route = createFileRoute("/responsible-ai")({
  head: () => ({ meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }], links: [{ rel: "canonical", href: url }] }),
  component: ResponsibleAiPage,
});

function ResponsibleAiPage() {
  return <PageShell><PageHeader eyebrow="Responsible AI" title="AI supports judgment. It does not replace it." description="AI Business Hub is designed to help you think, plan and create faster while keeping people responsible for important decisions." /><section className="container-page pb-20"><div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-3"><article><h2 className="text-lg font-semibold text-ink">Verify important information</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Review AI-generated facts, calculations, citations and recommendations before relying on them.</p></article><article><h2 className="text-lg font-semibold text-ink">Use qualified review</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Legal, financial, medical, regulatory, employment and security decisions should involve an appropriately qualified professional.</p></article><article><h2 className="text-lg font-semibold text-ink">Protect sensitive data</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Only provide information needed for the task and avoid sharing confidential data unless you are authorized to do so.</p></article></div><div className="mt-12 text-center"><Button asChild><Link to="/register">Start Free</Link></Button></div></section></PageShell>;
}