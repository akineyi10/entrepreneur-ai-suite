import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/analytics")({
  component: AnalyticsLayout,
});

const subtabs = [
  { to: "/admin/analytics", label: "Products", exact: true },
  { to: "/admin/analytics/assets", label: "Assets", exact: false },
  { to: "/admin/analytics/users", label: "Users", exact: false },
  { to: "/admin/analytics/content", label: "Content", exact: false },
] as const;

function AnalyticsLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="space-y-5">
      <nav aria-label="Analytics sections" className="flex flex-wrap gap-2 rounded-xl bg-muted/60 p-1.5">
        {subtabs.map((tab) => {
          const active = tab.exact ? pathname === tab.to : pathname.startsWith(tab.to);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                active ? "bg-background text-ink shadow-soft" : "text-muted-foreground hover:text-ink",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
      <Outlet />
    </div>
  );
}