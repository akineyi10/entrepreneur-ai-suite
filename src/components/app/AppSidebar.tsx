import { Link, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import {
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Compass,
  LayoutDashboard,
  Library,
  Receipt,
  Settings2,
  Sparkles,
  Star,
  Target,
  UserCog,
  Vault,
  CreditCard,
  Bell,
  Sparkle,
  LifeBuoy,
  CalendarCheck,
  Route,
  Briefcase,
  Gauge,
} from "lucide-react";

export interface NavItem {
  title: string;
  to: string;
  search?: Record<string, string>;
  icon: typeof BookOpen;
}

const navGroups: { label: string; items: NavItem[] }[] = [
  { label: "Home", items: [{ title: "Dashboard", to: "/dashboard", icon: LayoutDashboard }] },
  { label: "Build", items: [
    { title: "My Roadmap", to: "/roadmap", icon: Route },
    { title: "My Business", to: "/my-business", icon: Briefcase },
    { title: "My Journey", to: "/journey", icon: CalendarCheck },
    { title: "Business Systems", to: "/business-systems", icon: Compass },
    { title: "AI Copilot", to: "/copilot", icon: Sparkles },
    { title: "Idea Validator", to: "/idea-validator", icon: Gauge },
  ] },
  { label: "Learn", items: [{ title: "Academy", to: "/academy", icon: GraduationCap }] },
  { label: "Resources", items: [
    { title: "Master Asset Vault", to: "/vault", icon: Vault },
    { title: "Saved Resources", to: "/vault", search: { view: "favorites" }, icon: Star },
  ] },
  { label: "Track", items: [{ title: "Goals & Progress", to: "/goals", icon: Target }] },
  { label: "Account", items: [
    { title: "Profile", to: "/settings/profile", icon: UserCog },
    { title: "Subscription & Billing", to: "/subscription", icon: CreditCard },
    { title: "AI Settings", to: "/settings/ai", icon: Settings2 },
    { title: "Support", to: "/help", icon: LifeBuoy },
  ] },
  { label: "More", items: [
    { title: "Purchases & Downloads", to: "/my-library", icon: Library },
    { title: "Orders", to: "/orders", icon: Receipt },
    { title: "Notifications", to: "/notifications", icon: Bell },
    { title: "Product Updates", to: "/updates", icon: Sparkle },
    { title: "Specialized Solutions", to: "/defense", icon: ShieldCheck },
  ] },
];

export const navItems = navGroups.flatMap((group) => group.items);

export function AppNav({ onNavigate }: { onNavigate?: () => void }) {
  const location = useRouterState({ select: (s) => s.location });
  const { isAdmin } = useAuth();

  const isActive = (item: NavItem) => {
    const search = (location.search ?? {}) as Record<string, string | undefined>;
    const currentType = search["type"] ?? "";
    const currentView = search["view"] ?? "";
    if (location.pathname !== item.to) return false;
    return (
      (item.search?.["type"] ?? "") === currentType &&
      (item.search?.["view"] ?? "") === currentView
    );
  };

  return (
    <nav aria-label="Workspace" className="p-3">
      <div className="space-y-5">
        {navGroups.map((group) => <section key={group.label} aria-labelledby={`nav-${group.label.toLowerCase()}`}>
          <h2 id={`nav-${group.label.toLowerCase()}`} className="mb-1 px-3 text-[0.65rem] font-semibold uppercase text-muted-foreground">{group.label}</h2>
          <ul className="space-y-1">{group.items.map((item) => {
          const active = isActive(item);
          return (
            <li key={item.title}>
              <Link
                to={item.to}
                search={item.search ?? {}}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-ink"
                }`}
              >
                <item.icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.title}</span>
              </Link>
            </li>
          );
          })}</ul>
        </section>)}
        {isAdmin && <section aria-labelledby="nav-admin"><h2 id="nav-admin" className="mb-1 px-3 text-[0.65rem] font-semibold uppercase text-muted-foreground">Admin</h2><ul><li><Link to="/admin" onClick={onNavigate} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-ink"><ShieldCheck className="size-4" aria-hidden="true" />Internal admin</Link></li></ul></section>}
      </div>
    </nav>
  );
}