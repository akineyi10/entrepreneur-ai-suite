import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Database,
  HardDrive,
  KeyRound,
  Radio,
  Timer,
} from "lucide-react";
import { Panel, SourceTag } from "@/components/admin/OpsPrimitives";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/health")({
  component: PlatformHealth,
});

type Status = "ok" | "warn" | "unknown";

function StatusPill({ status }: { status: Status }) {
  const map = {
    ok: { label: "Operational", cls: "bg-primary/10 text-primary" },
    warn: { label: "Degraded", cls: "bg-destructive/10 text-destructive" },
    unknown: { label: "Not monitored", cls: "bg-muted text-muted-foreground" },
  } as const;
  const item = map[status];
  return (
    <span className={cn("rounded-full px-2.5 py-1 text-[0.68rem] font-medium", item.cls)}>
      {item.label}
    </span>
  );
}

function PlatformHealth() {
  const { user } = useAuth();
  const db = useQuery({
    queryKey: ["admin", "health", "db"],
    refetchInterval: 60_000,
    queryFn: async () => {
      const started = performance.now();
      const { error } = await supabase.from("assets").select("id", { count: "exact", head: true });
      if (error) throw error;
      return Math.round(performance.now() - started);
    },
  });

  const cards: {
    title: string;
    icon: typeof Database;
    status: Status;
    detail: string;
    live: boolean;
  }[] = [
    {
      title: "Database connectivity",
      icon: Database,
      status: db.isError ? "warn" : db.isLoading ? "unknown" : "ok",
      detail: db.isError
        ? "Last query failed — check policies and connectivity."
        : db.isLoading
          ? "Running connectivity probe…"
          : `Round trip ${db.data}ms on the assets table.`,
      live: true,
    },
    {
      title: "Authentication",
      icon: KeyRound,
      status: user ? "ok" : "warn",
      detail: user ? `Session active for ${user.email ?? "current admin"}.` : "No active session detected.",
      live: true,
    },
    {
      title: "Storage usage",
      icon: HardDrive,
      status: "unknown",
      detail: "No storage buckets provisioned yet — file delivery is metadata-only.",
      live: false,
    },
    {
      title: "API health",
      icon: Cloud,
      status: db.isError ? "warn" : "ok",
      detail: "Data API responding to admin reads.",
      live: true,
    },
    {
      title: "Background jobs",
      icon: Timer,
      status: "unknown",
      detail: "No scheduled jobs configured in this sprint.",
      live: false,
    },
    {
      title: "Realtime channels",
      icon: Radio,
      status: "unknown",
      detail: "Realtime is not subscribed to by the app today.",
      live: false,
    },
  ];

  return (
    <div className="space-y-5">
      <section aria-label="Platform health checks" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <article key={card.title} className="rounded-2xl border border-border bg-background p-5 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <card.icon className="size-4.5" aria-hidden="true" />
              </span>
              <SourceTag source={card.live ? "live" : "placeholder"} />
            </div>
            <div className="mt-4 flex items-center gap-2">
              <h2 className="font-display text-sm font-semibold text-ink">{card.title}</h2>
              <StatusPill status={card.status} />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{card.detail}</p>
          </article>
        ))}
      </section>

      <Panel title="System notifications" description="Operational messages for the team" source="placeholder">
        <ul className="space-y-3">
          <li className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4">
            <CheckCircle2 className="mt-0.5 size-4.5 text-primary" aria-hidden="true" />
            <p className="text-sm text-ink">
              All core services responded normally during the last health probe.
            </p>
          </li>
          <li className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4">
            <AlertTriangle className="mt-0.5 size-4.5 text-destructive" aria-hidden="true" />
            <p className="text-sm text-ink">
              Storage and background job monitoring are not connected yet — treat those cards as
              placeholders until the infrastructure sprint.
            </p>
          </li>
        </ul>
      </Panel>
    </div>
  );
}