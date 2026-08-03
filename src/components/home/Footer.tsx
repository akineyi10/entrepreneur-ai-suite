import { Mail, Sparkles } from "lucide-react";

const socials = [
  { label: "Instagram", value: "@aibusinesshubhq", href: "https://instagram.com/aibusinesshubhq" },
  { label: "TikTok", value: "@AIBusinessHubHQ", href: "https://tiktok.com/@AIBusinessHubHQ" },
  { label: "Etsy", value: "AIBusinessHubHQ", href: "https://www.etsy.com/shop/AIBusinessHubHQ" },
  { label: "Gumroad", value: "AIBusinessHubHQ", href: "https://aibusinesshubhq.gumroad.com" },
  { label: "Payhip", value: "payhip.com/AIBusinessHubHQ", href: "https://payhip.com/AIBusinessHubHQ" },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-background py-14">
      <div className="container-page">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Sparkles className="size-4.5" aria-hidden="true" />
              </span>
              <span className="font-display text-[0.98rem] font-semibold text-ink">
                AI Business Hub<sup className="ml-0.5 text-[0.6rem] align-super">™</sup>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Helping entrepreneurs, professionals, creators, and small businesses build, launch,
              grow, and scale using practical AI systems.
            </p>
            <a
              href="mailto:info@aibusinesshubcom.com"
              className="mt-5 inline-flex items-center gap-2 rounded-md text-sm font-medium text-primary hover:underline"
            >
              <Mail className="size-4" aria-hidden="true" />
              info@aibusinesshubcom.com
            </a>
          </div>

          <nav aria-label="Follow us">
            <h2 className="font-display text-sm font-semibold text-ink">Follow</h2>
            <ul className="mt-4 space-y-2.5">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="rounded-md text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    <span className="text-ink">{s.label}:</span> {s.value}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Legal">
            <h2 className="font-display text-sm font-semibold text-ink">Company</h2>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a href="#" className="rounded-md text-sm text-muted-foreground hover:text-primary">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="rounded-md text-sm text-muted-foreground hover:text-primary">
                  Terms
                </a>
              </li>
              <li>
                <a
                  href="#newsletter"
                  className="rounded-md text-sm text-muted-foreground hover:text-primary"
                >
                  Contact
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 border-t border-border pt-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} AI Business Hub™. Work Smarter. Build Faster. Grow with AI.
        </div>
      </div>
    </footer>
  );
}