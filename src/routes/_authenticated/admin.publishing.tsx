import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock } from "lucide-react";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { MetricCard, Panel, RankedList } from "@/components/admin/OpsPrimitives";
import { assetStatusBreakdownQuery, publishingActivityQuery } from "@/lib/queries/admin";

export const Route = createFileRoute("/_authenticated/admin/publishing")({
  component: PublishingOps,
});

const SCHEDULE = [
  { date: "Next Monday", title: "Offer Positioning Framework v2.1", owner: "Content team" },
  { date: "In 2 weeks", title: "Launch Kit™ refresh", owner: "Product team" },
  { date: "End of month", title: "Automation Playbook additions", owner: "Ops team" },
];

function PublishingOps() {
  const breakdown = useQuery(assetStatusBreakdownQuery);
  const activity = useQuery(publishingActivityQuery);

  if (breakdown.isLoading) return <LoadingBlock label="Loading publishing operations" />;
  if (breakdown.error) return <ErrorState onRetry={() => void breakdown.refetch()} />;

  const byStatus = new Map((breakdown.data?.status ?? []).map((s) => [s.label, s.value]));
  const stages = ["Draft", "In Review", "Approved", "Published", "Archived"];

  return (
    <div className="space-y-5">
      <section aria-label="Workflow counts" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        {stages.map((stage) => (
          <MetricCard key={stage} label={stage} value={byStatus.get(stage) ?? 0} hint="Assets in this state" />
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Recent publishing activity" description="Latest asset version records" source="live">
          {activity.isLoading ? (
            <LoadingBlock label="Loading activity" />
          ) : (
            <RankedList
              rows={(activity.data?.versions ?? []).slice(0, 10).map((v) => ({
                key: `${v.asset_id}-${v.version}`,
                title: v.change_summary,
                meta: `${v.asset_id} · v${v.version} · ${v.author_label}`,
                value: v.released_on,
              }))}
              emptyLabel="No publishing activity yet."
            />
          )}
        </Panel>

        <Panel
          title="Release calendar"
          description="Planned publishing windows"
          source="placeholder"
        >
          <ul className="space-y-3">
            {SCHEDULE.map((item) => (
              <li
                key={item.title}
                className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4"
              >
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <CalendarClock className="size-4.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium text-ink">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.date} · {item.owner}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}