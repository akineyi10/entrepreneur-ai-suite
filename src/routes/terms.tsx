import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, PageShell } from "@/components/site/PageShell";

const title = "Terms of Service — AI Business Hub™";
const description =
  "The terms that govern your account, memberships, and digital products on AI Business Hub: acceptable use, payments and refunds, and liability.";
const url = "https://www.aibusinesshubcom.com/terms";

// NOTE (owner): "Last updated" date below should be set to the real publish
// date when this page goes live. Have a lawyer review before taking payments.
const LAST_UPDATED = "December 28, 2026";

const sections: { heading: string; body: string[]; bullets?: string[] }[] = [
  {
    heading: "The service",
    body: [
      "AI Business Hub™ provides business education content — frameworks, worksheets, AI prompts, templates, courses, and tools — through free and paid memberships and digital products.",
    ],
  },
  {
    heading: "Accounts",
    body: [],
    bullets: [
      "You are responsible for your account and for keeping your login details secure.",
      "You must provide accurate information and be legally able to enter this agreement.",
      "One account per person; accounts may not be shared or resold.",
    ],
  },
  {
    heading: "Digital products and acceptable use",
    body: [],
    bullets: [
      "Content is licensed for your own business use only.",
      "You may not copy, redistribute, resell, or publish our frameworks, prompts, templates, or course materials, in whole or in part, except where a product explicitly grants that right.",
      "You may not use the site to break the law, infringe others' rights, or attempt to access other users' accounts or our systems.",
    ],
  },
  {
    heading: "Payments and refunds",
    body: [],
    bullets: [
      // NOTE (owner): currency placeholder from the approved draft — the draft
      // assumed USD. Confirm the checkout currency before publishing.
      "Prices are shown at checkout in USD and are charged by our payment provider at the time of purchase.",
      // NOTE (owner): refund policy placeholder — the 14-day option from the
      // approved draft was used. The alternative in the draft was "all sales
      // final". OWNER CONFIRMATION REQUIRED before publishing.
      "Digital products may be refunded within 14 days of purchase if the product has not been substantially downloaded or used.",
      // NOTE (owner): billing-period placeholder — the draft left
      // "[monthly/annually]" open. Plans currently sold are monthly and
      // annual; confirm the wording before publishing.
      "Memberships renew monthly or annually, depending on the plan you choose, until cancelled. You may cancel at any time; access continues until the end of the paid period.",
    ],
  },
  {
    heading: "No earnings guarantee",
    body: [
      "Our content is educational. We do not guarantee revenue, profit, or any specific business result. Your results depend on your own effort, experience, and market conditions. Nothing on this site is financial, legal, or tax advice.",
    ],
  },
  {
    heading: "AI content",
    body: [
      "Some content and features involve artificial intelligence. AI output may contain errors and should be reviewed before use in your business.",
    ],
  },
  {
    heading: "Liability",
    body: [
      "The site and content are provided \"as is.\" To the maximum extent permitted by law, AI Business Hub is not liable for indirect or consequential losses arising from use of the site or content. Nothing in these terms limits liability that cannot legally be limited.",
    ],
  },
  {
    heading: "Changes and governing law",
    body: [
      // NOTE (owner): governing-law placeholder — the draft left
      // "[State/Country]" open. OWNER CONFIRMATION REQUIRED (which US state
      // or country) before publishing.
      "We may update these terms; continued use after changes means you accept them. These terms are governed by the laws of the jurisdiction in which AI Business Hub operates.",
    ],
  },
];

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: url }],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Legal"
        title="Terms of Service"
        description={`Last updated: ${LAST_UPDATED}. By creating an account or using aibusinesshubcom.com, you agree to these terms.`}
      />
      <section className="container-page py-14 sm:py-16">
        <div className="max-w-3xl space-y-10">
          {sections.map((s) => (
            <div key={s.heading}>
              <h2 className="text-xl font-semibold text-ink">{s.heading}</h2>
              {s.body.map((p) => (
                <p key={p.slice(0, 32)} className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {p}
                </p>
              ))}
              {s.bullets && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
                  {s.bullets.map((b) => (
                    <li key={b.slice(0, 32)}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <p className="text-base leading-relaxed text-muted-foreground">
            <strong className="text-ink">Contact:</strong>{" "}
            <a href="mailto:info@aibusinesshubcom.com" className="font-medium text-primary hover:underline">
              info@aibusinesshubcom.com
            </a>
          </p>
        </div>
      </section>
    </PageShell>
  );
}
