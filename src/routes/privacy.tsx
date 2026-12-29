import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, PageShell } from "@/components/site/PageShell";

const title = "Privacy Policy — AI Business Hub™";
const description =
  "What information AI Business Hub collects, how it is used, and the choices and rights you have over your personal information.";
const url = "https://www.aibusinesshubcom.com/privacy";

// NOTE (owner): "Last updated" date below should be set to the real publish
// date when this page goes live. Have a lawyer review before taking payments.
const LAST_UPDATED = "December 28, 2026";

const sections: { heading: string; body: string[]; bullets?: string[] }[] = [
  {
    heading: "Information we collect",
    body: [],
    bullets: [
      "Account information: your name, email address, and password (stored securely by our authentication provider — we never see or store your plain-text password) when you create an account.",
      "Sign-in providers: if you sign in with Google, Apple, or phone, we receive the basic profile information that provider shares with us (such as name and email).",
      "Contact messages: name, email, subject, and message when you use our contact form.",
      "Purchase information: if you buy a product, payment is processed by our payment provider. We receive confirmation of your purchase and the product purchased; we do not store your full card number.",
      "Usage data: pages visited, device/browser type, and general usage statistics, collected through cookies and similar technologies.",
    ],
  },
  {
    heading: "How we use your information",
    body: [],
    bullets: [
      "To provide and maintain your account, membership, and purchased products.",
      "To deliver the free QuickStart Kit and other content you request.",
      "To respond to your messages and provide support.",
      "To send service emails (account, purchase, and product updates). Marketing emails are sent only with your consent, and every marketing email includes an unsubscribe link.",
      "To improve our content, products, and website security.",
    ],
  },
  {
    heading: "What we do not do",
    body: [
      "We do not sell your personal information. We do not share your information with third parties except the service providers needed to run the site (hosting, authentication, email, and payment processing), and only for that purpose.",
    ],
  },
  {
    heading: "Cookies",
    body: [
      "We use essential cookies to keep you signed in and the site working, and may use analytics cookies to understand how the site is used. You can block cookies in your browser settings; some features may not work without essential cookies.",
    ],
  },
  {
    heading: "Your rights",
    body: [
      // NOTE (owner): the 30-day response time is the standard placeholder from
      // the approved draft — confirm before publishing.
      "You may request access to, correction of, or deletion of your personal information at any time by emailing info@aibusinesshubcom.com. We respond within 30 days.",
    ],
  },
  {
    heading: "Data retention and security",
    body: [
      "We keep account information while your account is active and delete it on request, except records we must keep for legal, tax, or security reasons. We use reasonable technical measures to protect your information, but no online service is completely secure.",
    ],
  },
  {
    heading: "Children",
    body: [
      "This site is for business users and is not directed at children under 13 (or the minimum age in your country). We do not knowingly collect children's information.",
    ],
  },
  {
    heading: "Changes",
    body: [
      "We may update this policy. Material changes will be posted on this page with a new \"Last updated\" date.",
    ],
  },
];

export const Route = createFileRoute("/privacy")({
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
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        description={`Last updated: ${LAST_UPDATED}. AI Business Hub™ ("AI Business Hub," "we," "us") operates aibusinesshubcom.com. This policy explains what information we collect, how we use it, and your choices.`}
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
