import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { LogOut, Menu, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { useSignOut } from "@/hooks/use-sign-out";
import { NotificationBell } from "@/components/success/NotificationBell";
import { AppNav } from "./AppSidebar";

export function AppShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { displayName, profile, user } = useAuth();
  const signOut = useSignOut();

  return (
    <div className="min-h-screen bg-muted/40">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-background lg:flex">
          <Link to="/" className="flex items-center gap-2.5 rounded-md px-5 py-5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="size-4.5" aria-hidden="true" />
            </span>
            <span className="font-display text-sm font-semibold text-ink">
              AI Business Hub<sup className="ml-0.5 align-super text-[0.6rem]">™</sup>
            </span>
          </Link>
          <div className="flex-1 overflow-y-auto">
            <AppNav />
          </div>
          <div className="space-y-2 border-t border-border p-4">
            <div className="rounded-xl bg-muted px-3 py-2">
              <p className="truncate text-xs font-semibold text-ink">{displayName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {profile?.email ?? user?.email ?? "Signed in"}
              </p>
            </div>
            <Button
              variant="outline"
              className="w-full rounded-xl"
              onClick={() => void signOut()}
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </Button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xl">
            <div className="flex items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="min-h-11 min-w-11 lg:hidden"
                    aria-label="Open workspace navigation"
                  >
                    <Menu className="size-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 p-0">
                  <SheetHeader className="border-b border-border px-5 py-4 text-left">
                    <SheetTitle className="font-display text-sm">Workspace</SheetTitle>
                  </SheetHeader>
                  <div className="overflow-y-auto">
                    <AppNav onNavigate={() => setOpen(false)} />
                  </div>
                </SheetContent>
              </Sheet>

              <div className="min-w-0 flex-1">
                <h1 className="truncate text-lg font-semibold text-ink">{title}</h1>
                <p className="truncate text-sm text-muted-foreground">{description}</p>
              </div>
              <NotificationBell />
              {actions}
            </div>
          </header>

          <main id="main" className="px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}