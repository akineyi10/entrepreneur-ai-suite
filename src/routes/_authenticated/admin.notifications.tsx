import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, BellRing, CalendarClock, Package, UserPlus } from "lucide-react";
import { LoadingBlock } from "@/components/state/DataStates";
import { Panel } from "@/components/admin/OpsPrimitives";
import { executiveMetricsQuery, publishingActivityQuery } from "@/lib/queries/admin";

export const Route = createFileRoute("/_authenticated/admin/notifications")({
  component: NotificationsCenter,
});

function NotificationsCenter() {
  const metrics = useQuery(executiveMetricsQuery);
  const activity = useQuery(publishingActivityQuery);

  const live = [
    metrics.data
      ? {
          key: "registrations",
          icon: UserPlus,
          title: `${metrics.data.newRegistrations7} new registrations in the last 7 days`,
          detail: `${metrics.data.users} member profiles in total.`,
        }
      : null,
    activity.data?.versions[0]
      ? {
          key: "publishing",
          icon: Package,
          title: `Latest publish: ${activity.data.versions[0].change_summary}`,
          detail: `${activity.data.versions[0].asset_id} · v${activity.data.versions[0].version} · ${activity.data.versions[0].released_on}`,
        }
      : null,
    activity.data?.releases[0]
      ? {
          key: "release",
          icon: CalendarClock,
          title: `Most recent release: ${activity.data.releases[0].product_slug} v${activity.data.releases[0].version}`,
          detail: activity.data.releases[0].notes,
        }
      : null,
  ].filter(Boolean) as { key: string; icon: typeof UserPlus; title: string; detail: string }[];

  return (
    <div className="space-y-5">
      <Panel title="Operational notifications" description="Generated from current platform data" source="live">
        {metrics.isLoading || activity.isLoading ? (
          <LoadingBlock label="Loading notifications" />
        ) : live.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing to report right now.</p>
        ) : (
          <ul className="space-y-3">
            {live.map((n) => (
              <li key={n.key} className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <n.icon className="size-4.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium text-ink">{n.title}</p>
                  <p className="text-xs text-muted-foreground">{n.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Alerts & jobs" description="Sample alerts until monitoring is wired" source="placeholder">
        <ul className="space-y-3">
          <li className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4">
            <AlertTriangle className="mt-0.5 size-4.5 text-destructive" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-ink">Nightly export job not configured</p>
              <p className="text-xs text-muted-foreground">Background jobs ship in a later sprint.</p>
            </div>
          </li>
          <li className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4">
            <BellRing className="mt-0.5 size-4.5 text-primary" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-ink">Upcoming release window next Monday</p>
              <p className="text-xs text-muted-foreground">Confirm review sign-off before publishing.</p>
            </div>
          </li>
        </ul>
      </Panel>
    </div>
  );
}