import {
  BookOpen,
  ClipboardList,
  LayoutTemplate,
  MessageSquareCode,
  Network,
  Search,
  Sparkles,
} from "lucide-react";
import { useCatalogStats } from "@/lib/queries/catalog";

const railItems = [
  { icon: Sparkles, label: "Overview", active: true },
  { icon: BookOpen, label: "Frameworks" },
  { icon: ClipboardList, label: "Worksheets" },
  { icon: MessageSquareCode, label: "Prompts" },
  { icon: LayoutTemplate, label: "Templates" },
  { icon: Network, label: "Diagrams" },
];

const tileConfig = [
  { label: "Frameworks", type: "Framework", tone: "text-primary bg-primary/10" },
  { label: "AI Prompts", type: "Prompt", tone: "text-sky bg-sky/15" },
  { label: "Worksheets", type: "Worksheet", tone: "text-success bg-success/12" },
  { label: "Templates", type: "Template", tone: "text-ink bg-ink/8" },
] as const;

const rows = [
  { id: "FW-001", title: "A.I.M. Framework™", type: "Framework" },
  { id: "FW-004", title: "PROMPT+ Framework™", type: "Framework" },
  { id: "WS-002", title: "Quarterly Planning Worksheet", type: "Worksheet" },
];

export function HeroDashboard() {
  const { byType, isLoading, isError } = useCatalogStats();
  const tiles = tileConfig.map((t) => ({
    ...t,
    // Never present a loading or failed catalogue as "0" — that reads as
    // an empty vault. Show a dash until real counts arrive.
    value: isLoading || isError ? "—" : String(byType[t.type] ?? 0),
  }));
  return (
    <div
      role="img"
      aria-label="Preview of the AI Business Hub member dashboard showing the asset vault, library counts and recent assets"
      className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-lift"
    >
      <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-4 py-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </span>
        <span className="ml-2 flex flex-1 items-center gap-2 rounded-lg bg-background px-3 py-1.5 text-[0.7rem] text-muted-foreground">
          <Search className="size-3" aria-hidden="true" />
          Search the Master Asset Vault
        </span>
      </div>

      <div className="flex">
        <div className="hidden w-40 shrink-0 border-r border-border bg-sidebar/60 p-3 sm:block">
          {railItems.map((item) => (
            <div
              key={item.label}
              className={`mb-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium ${
                item.active ? "bg-primary/10 text-primary" : "text-muted-foreground"
              }`}
            >
              <item.icon className="size-3.5" aria-hidden="true" />
              {item.label}
            </div>
          ))}
        </div>

        <div className="min-w-0 flex-1 p-4 sm:p-5">
          <p className="font-display text-sm font-semibold text-ink">Welcome back</p>
          <p className="text-xs text-muted-foreground">Continue building your business.</p>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {tiles.map((t) => (
              <div key={t.label} className="rounded-xl border border-border bg-background p-3">
                <p className={`inline-flex rounded-md px-1.5 py-0.5 text-[0.65rem] font-medium ${t.tone}`}>
                  {t.label}
                </p>
                <p className="mt-2 font-display text-lg font-semibold text-ink">{t.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-2xl border border-border bg-background">
            <p className="border-b border-border px-4 py-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Recently added
            </p>
            <ul className="divide-y divide-border">
              {rows.map((r) => (
                <li key={r.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.65rem] text-muted-foreground">
                    {r.id}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink">
                    {r.title}
                  </span>
                  <span className="hidden text-[0.7rem] text-muted-foreground sm:inline">
                    {r.type}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 rounded-2xl bg-ink p-4">
            <p className="text-[0.7rem] font-medium text-background/70">Current focus</p>
            <p className="mt-1 font-display text-sm font-semibold text-background">
              Launch plan · Week 1
            </p>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-background/20">
              <div className="h-full w-2/3 rounded-full bg-sky" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}