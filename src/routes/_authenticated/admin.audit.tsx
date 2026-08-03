import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { FileText, Package, ShieldCheck, UserPlus } from "lucide-react";
import { LoadingBlock } from "@/components/state/DataStates";
import { Panel } from "@/components/admin/OpsPrimitives";
import { publishingActivityQuery } from "@/lib/queries/admin";

export const Route = createFileRoute("/_authenticated/admin/audit")({
  component: AuditLog,
});

const DEMO_EVENTS = [
  { icon: ShieldCheck, actor: "owner@aibusinesshub.com", action: "Granted admin role to a teammate", when: "Today" },
  { icon: UserPlus, actor: "system", action: "New member registration approved", when: "Yesterday" },
  { icon: Package, actor: "ops@aibusinesshub.com", action: "Published Launch Kit™ v1.2 to the store", when: "3 days ago" },
  { icon: FileText, actor: "content@aibusinesshub.com", action: "Moved 4 assets from Review to Published", when: "Last week" },
];

function AuditLog() {
  const activity = useQuery(publishingActivityQuery);

  return (
    <div className="space-y-5">
      <Panel
        title="Content audit trail"
        description="Derived from recorded asset version history"
        source="live"
      >
        {activity.isLoading ? (
          <LoadingBlock label="Loading audit trail" />
        ) : (activity.data?.versions.length ?? 0) === 0 ? (
          <p className="text-sm text-muted-foreground">No version history recorded yet.</p>
        ) : (
          <ol className="relative space-y-5 border-l border-border pl-6">
            {(activity.data?.versions ?? []).slice(0, 12).map((v) => (
              <li key={`${v.asset_id}-${v.version}`} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[1.72rem] top-1.5 size-2.5 rounded-full border-2 border-background bg-primary"
                />
                <p className="text-sm font-medium text-ink">{v.change_summary}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {v.author_label} · {v.asset_id} · v{v.version} · {v.released_on}
                </p>
              </li>
            ))}
          </ol>
        )}
      </Panel>

      <Panel
        title="Administrative actions"
        description="Sample timeline until action logging is persisted"
        source="placeholder"
      >
        <ol className="space-y-3">
          {DEMO_EVENTS.map((e) => (
            <li key={e.action} className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <e.icon className="size-4.5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-medium text-ink">{e.action}</p>
                <p className="text-xs text-muted-foreground">
                  {e.actor} · {e.when}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}