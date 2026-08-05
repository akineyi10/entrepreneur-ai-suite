import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Internal Admin — AI Business Hub™" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});

const tabs = [
  { to: "/admin", label: "Dashboard", exact: true },
  { to: "/admin/analytics", label: "Analytics", exact: false },
  { to: "/admin/publishing", label: "Publishing", exact: false },
  { to: "/admin/asset-index", label: "Asset index", exact: false },
  { to: "/admin/assets", label: "Assets", exact: false },
  { to: "/admin/import", label: "Import", exact: false },
  { to: "/admin/launch", label: "Launch readiness", exact: false },
  { to: "/admin/commerce", label: "Commerce", exact: false },
  { to: "/admin/products", label: "Products", exact: false },
  { to: "/admin/releases", label: "Releases", exact: false },
  { to: "/admin/entitlements", label: "Entitlements", exact: false },
  { to: "/admin/promotions", label: "Promotions", exact: false },
  { to: "/admin/systems", label: "Business systems", exact: false },
  { to: "/admin/academy/courses", label: "Academy courses", exact: false },
  { to: "/admin/academy/modules", label: "Academy modules", exact: false },
  { to: "/admin/academy/lessons", label: "Academy lessons", exact: false },
  { to: "/admin/academy/paths", label: "Academy paths", exact: false },
  { to: "/admin/users", label: "Users", exact: false },
  { to: "/admin/health", label: "Platform health", exact: false },
  { to: "/admin/audit", label: "Audit log", exact: false },
  { to: "/admin/flags", label: "Feature flags", exact: false },
  { to: "/admin/notifications", label: "Notifications", exact: false },
] as const;

function AdminLayout() {
  const { isAdmin, loading: adminLoading } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <AppShell
      title="Internal admin"
      description="Operations, analytics and monitoring for the AI Business Hub team."
      actions={
        <span className="hidden items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary sm:inline-flex">
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          Admin only
        </span>
      }
    >
      {adminLoading ? (
        <LoadingBlock label="Checking your access" />
      ) : !isAdmin ? (
        <ErrorState
          title="Admin access required"
          description="Your account doesn't have the admin role. Ask a team owner to grant it if you need access."
        />
      ) : (
        <div className="space-y-6">
          <nav aria-label="Admin sections" className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const active = tab.exact ? pathname === tab.to : pathname.startsWith(tab.to);
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  className={cn(
                    "rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-ink",
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
          <Outlet />
        </div>
      )}
    </AppShell>
  );
}