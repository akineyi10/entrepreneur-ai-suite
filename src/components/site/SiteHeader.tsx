import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Menu, ShoppingCart, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useSignOut } from "@/hooks/use-sign-out";
import { useCart } from "@/lib/queries/cart";
import { cn } from "@/lib/utils";

const links = [
  { label: "Platform", to: "/" },
  { label: "Business Systems", to: "/business-systems" },
  { label: "Master Asset Vault", to: "/library" },
  { label: "Academy", to: "/academy" },
  { label: "Pricing", to: "/pricing" },
  { label: "Resources", to: "/resources" },
] as const;

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { session, displayName } = useAuth();
  const signOut = useSignOut();
  const { count } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled || open
          ? "border-b border-border bg-background/90 backdrop-blur-xl"
          : "bg-transparent",
      )}
    >
      <nav aria-label="Main" className="container-page flex h-18 items-center justify-between py-4">
        <Link to="/" className="flex min-w-0 items-center gap-2.5 rounded-md">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
            <Sparkles className="size-4.5" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap font-display text-[0.98rem] font-semibold tracking-tight text-ink">
            AI Business Hub<sup className="ml-0.5 align-super text-[0.6rem]">™</sup>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.label}>
              <Link
                to={l.to}
                activeOptions={{ exact: l.to === "/" }}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
                activeProps={{ className: "text-ink font-semibold" }}
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li className="group relative">
            <button type="button" className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-ink">Specialized Solutions<ChevronDown className="size-3.5" aria-hidden="true" /></button>
            <div className="invisible absolute right-0 top-full w-72 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="rounded-xl border border-border bg-background p-2 shadow-lift"><Link to="/ai-defense" className="block rounded-lg p-3 hover:bg-muted"><span className="block text-sm font-semibold text-ink">Government, Security &amp; Compliance</span><span className="mt-1 block text-xs text-muted-foreground">AI Defense inside AI Business Hub</span></Link></div>
            </div>
          </li>
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          {session ? (
            <>
              <Button variant="ghost" asChild className="relative text-ink">
                <Link to="/cart" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
                  <ShoppingCart className="size-4.5" aria-hidden="true" />
                  {count > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex size-4.5 items-center justify-center rounded-full bg-primary text-[0.62rem] font-semibold text-primary-foreground">
                      {count}
                    </span>
                  )}
                </Link>
              </Button>
              <Button variant="ghost" asChild className="text-ink">
                <Link to="/dashboard">{displayName}'s workspace</Link>
              </Button>
              <Button variant="outline" className="rounded-xl" onClick={() => void signOut()}>
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild className="text-ink">
                <Link to="/login" search={{ redirect: undefined }}>Sign In</Link>
              </Button>
              <Button asChild className="rounded-xl shadow-soft">
                <Link to="/register">Start Free</Link>
              </Button>
            </>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="min-h-11 min-w-11 lg:hidden"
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
                <Link
                  to={l.to}
                  activeOptions={{ exact: l.to === "/" }}
                  className="block rounded-md px-2 py-3 text-sm font-medium text-muted-foreground hover:text-ink"
                  activeProps={{ className: "text-ink font-semibold" }}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li><p className="px-2 pt-4 text-xs font-semibold uppercase text-muted-foreground">Specialized Solutions</p><Link to="/ai-defense" className="block rounded-md px-2 py-3 text-sm font-medium text-muted-foreground hover:text-ink">Government, Security &amp; Compliance</Link></li>
            <li className="mt-2 flex gap-2 px-2 pb-3">
              {session ? (
                <>
                  <Button asChild className="flex-1 rounded-xl">
                    <Link to="/dashboard">My workspace</Link>
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 rounded-xl"
                    onClick={() => void signOut()}
                  >
                    Sign out
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" asChild className="flex-1 rounded-xl">
                    <Link to="/login" search={{ redirect: undefined }}>Sign In</Link>
                  </Button>
                  <Button asChild className="flex-1 rounded-xl">
                    <Link to="/register">Start Free</Link>
                  </Button>
                </>
              )}
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}