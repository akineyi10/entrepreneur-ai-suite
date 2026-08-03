import { useEffect, useState } from "react";
import { Menu, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { label: "Home", href: "#top" },
  { label: "Library", href: "#featured-systems" },
  { label: "Products", href: "#featured-product" },
  { label: "Academy", href: "#how-it-works" },
  { label: "About", href: "#why" },
  { label: "Contact", href: "#newsletter" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "border-b border-border bg-background/85 backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <nav aria-label="Main" className="container-page flex h-18 items-center justify-between py-4">
        <a href="#top" className="flex items-center gap-2.5 rounded-md">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
            <Sparkles className="size-4.5" aria-hidden="true" />
          </span>
          <span className="font-display text-[0.98rem] font-semibold tracking-tight text-ink">
            AI Business Hub<sup className="ml-0.5 text-[0.6rem] align-super">™</sup>
          </span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          <Button variant="ghost" className="text-ink">
            Sign In
          </Button>
          <Button className="rounded-xl shadow-soft">Get Started</Button>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </nav>

      {open && (
        <div id="mobile-nav" className="border-t border-border bg-background lg:hidden">
          <ul className="container-page flex flex-col py-3">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-2 py-3 text-sm font-medium text-muted-foreground hover:text-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li className="mt-2 flex gap-2 px-2 pb-3">
              <Button variant="outline" className="flex-1 rounded-xl">
                Sign In
              </Button>
              <Button className="flex-1 rounded-xl">Get Started</Button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}