import { Link } from "@tanstack/react-router";
import { Mail, Sparkles } from "lucide-react";

const socials = [
  { label: "Instagram", value: "@AIBusinessHubHQ", href: "https://instagram.com/aibusinesshubhq" },
  { label: "TikTok", value: "@AIBusinessHubHQ", href: "https://tiktok.com/@AIBusinessHubHQ" },
  { label: "Etsy", value: "AIBusinessHubHQ", href: "https://www.etsy.com/shop/AIBusinessHubHQ" },
  { label: "Gumroad", value: "AIBusinessHubHQ", href: "https://aibusinesshubhq.gumroad.com" },
  { label: "Payhip", value: "payhip.com/AIBusinessHubHQ", href: "https://payhip.com/AIBusinessHubHQ" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background py-14">
      <div className="container-page">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Sparkles className="size-4.5" aria-hidden="true" />
              </span>
              <span className="whitespace-nowrap font-display text-[0.98rem] font-semibold text-ink">
                AI Business Hub<sup className="ml-0.5 align-super text-[0.6rem]">™</sup>
              </span>
            </div>
            <p className="mt-4 max-w-sm break-words text-sm leading-relaxed text-muted-foreground">
              Helping entrepreneurs, professionals, creators, and small businesses build, launch,
              grow, and automate using guided AI business systems.
            </p>
            <a
              href="mailto:info@aibusinesshubcom.com"
              className="mt-5 inline-flex items-center gap-2 rounded-md text-sm font-medium text-primary hover:underline"
            >
              <Mail className="size-4" aria-hidden="true" />
              info@aibusinesshubcom.com
            </a>
          </div>

          <nav aria-label="Explore">
            <h2 className="font-display text-sm font-semibold text-ink">Explore</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/business-systems" className="rounded-md text-muted-foreground hover:text-primary">Business Systems</Link>
              </li>
              <li>
                <Link to="/library" className="rounded-md text-muted-foreground hover:text-primary">
                  Library
                </Link>
              </li>
              <li>
                <Link to="/ai-defense" className="rounded-md text-muted-foreground hover:text-primary">Government, Security &amp; Compliance</Link>
              </li>
              <li>
                <Link to="/products" className="rounded-md text-muted-foreground hover:text-primary">
                  Products
                </Link>
              </li>
              <li>
                <Link to="/responsible-ai" className="rounded-md text-muted-foreground hover:text-primary">Responsible AI</Link>
              </li>
              <li>
                <Link to="/store" className="rounded-md text-muted-foreground hover:text-primary">
                  Store
                </Link>
              </li>
              <li>
                <Link to="/free-kit" className="rounded-md text-muted-foreground hover:text-primary">
                  Free QuickStart Kit™
                </Link>
              </li>
              <li>
                <Link to="/library" className="rounded-md text-muted-foreground hover:text-primary">
                  Master Asset Vault
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="rounded-md text-muted-foreground hover:text-primary">
                  Member Dashboard
                </Link>
              </li>
            </ul>
          </nav>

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

          <nav aria-label="Company">
            <h2 className="font-display text-sm font-semibold text-ink">Company</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="rounded-md text-muted-foreground hover:text-primary">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="rounded-md text-muted-foreground hover:text-primary">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="rounded-md text-muted-foreground hover:text-primary">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="rounded-md text-muted-foreground hover:text-primary">
                  Terms
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 border-t border-border pt-6 text-xs leading-relaxed text-muted-foreground">
          © {new Date().getFullYear()} AI Business Hub™.{" "}
          <span className="whitespace-nowrap">Build Smarter.</span>{" "}
          <span className="whitespace-nowrap">Grow Faster.</span>{" "}
          <span className="whitespace-nowrap">Automate Everything.</span>
        </div>
      </div>
    </footer>
  );
}