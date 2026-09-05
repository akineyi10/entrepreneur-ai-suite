import { Link, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import {
  BookOpen,
  GraduationCap,
  Waypoints,
  ShieldCheck,
  Boxes,
  ClipboardList,
  FileText,
  Download,
  Compass,
  LayoutDashboard,
  LayoutTemplate,
  Library,
  MessageSquareCode,
  Network,
  PieChart,
  NotebookPen,
  Receipt,
  Settings2,
  Sparkles,
  Wand2,
  Star,
  Target,
  UserCog,
  Vault,
  Search,
  Rocket,
  CreditCard,
  CalendarCheck,
  Trophy,
  Bell,
  Sparkle,
  LifeBuoy,
  ShoppingCart,
  KeyRound,
} from "lucide-react";

export interface NavItem {
  title: string;
  to: string;
  search?: Record<string, string>;
  icon: typeof BookOpen;
}

export const navItems: NavItem[] = [
  { title: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { title: "7-Day Journey", to: "/journey", icon: CalendarCheck },
  { title: "Achievements", to: "/achievements", icon: Trophy },
  { title: "Weekly review", to: "/weekly-review", icon: PieChart },
  { title: "Academy", to: "/academy", icon: GraduationCap },
  { title: "Course catalog", to: "/academy/courses", icon: BookOpen },
  { title: "Learning paths", to: "/academy/paths", icon: Waypoints },
  { title: "Student dashboard", to: "/academy/dashboard", icon: GraduationCap },
  { title: "Search", to: "/search", icon: Search },
  { title: "AI Copilot", to: "/copilot", icon: Sparkles },
  { title: "Prompt Builder", to: "/prompt-builder", icon: Wand2 },
  { title: "Goals", to: "/goals", icon: Target },
  { title: "Workspace Notes", to: "/notes", icon: NotebookPen },
  { title: "Business Systems", to: "/business-systems", icon: Compass },
  { title: "AI Defense", to: "/defense", icon: ShieldCheck },
  { title: "Master Asset Vault", to: "/vault", icon: Vault },

  { title: "Collections", to: "/collections", icon: Boxes },
  { title: "Frameworks", to: "/vault", search: { type: "Framework" }, icon: BookOpen },
  { title: "Worksheets", to: "/vault", search: { type: "Worksheet" }, icon: ClipboardList },
  { title: "Prompt Library", to: "/vault", search: { type: "Prompt" }, icon: MessageSquareCode },
  { title: "Templates", to: "/vault", search: { type: "Template" }, icon: LayoutTemplate },
  { title: "Diagrams", to: "/vault", search: { type: "Diagram" }, icon: Network },
  { title: "Dashboards", to: "/vault", search: { type: "Dashboard" }, icon: PieChart },
  { title: "Case Studies", to: "/vault", search: { type: "Case Study" }, icon: FileText },
  { title: "Favorites", to: "/vault", search: { view: "favorites" }, icon: Star },
  { title: "My Library", to: "/my-library", icon: Library },
  { title: "Downloads", to: "/downloads", icon: Download },
  { title: "Cart", to: "/cart", icon: ShoppingCart },
  { title: "Orders & licenses", to: "/orders", icon: Receipt },
  { title: "Licences", to: "/licenses", icon: KeyRound },
  { title: "Membership", to: "/subscription", icon: CreditCard },
  { title: "Billing", to: "/billing", icon: CreditCard },
  { title: "Product updates", to: "/updates", icon: Sparkle },
  { title: "Notifications", to: "/notifications", icon: Bell },
  { title: "Success Center", to: "/help", icon: LifeBuoy },
  { title: "Preferences", to: "/settings/profile", icon: UserCog },
  { title: "AI settings", to: "/settings/ai", icon: Settings2 },
  { title: "Getting started", to: "/welcome", icon: Rocket },
  { title: "Account", to: "/dashboard", search: { view: "account" }, icon: UserCog },
];

export function AppNav({ onNavigate }: { onNavigate?: () => void }) {
  const location = useRouterState({ select: (s) => s.location });
  const { isAdmin } = useAuth();
  const items = isAdmin
    ? [...navItems, { title: "Internal admin", to: "/admin", icon: ShieldCheck } as NavItem]
    : navItems;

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
      <ul className="space-y-1">
        {items.map((item) => {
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
        })}
      </ul>
    </nav>
  );
}