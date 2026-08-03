import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { CategoryBars, MetricCard, Panel, RankedList, TrendChart } from "@/components/admin/OpsPrimitives";
import { signupsSeriesQuery, userEngagementQuery } from "@/lib/queries/admin";

export const Route = createFileRoute("/_authenticated/admin/analytics/users")({
  component: UserAnalytics,
});

function UserAnalytics() {
  const engagement = useQuery(userEngagementQuery);
  const signups = useQuery(signupsSeriesQuery);

  if (engagement.isLoading) return <LoadingBlock label="Loading user analytics" />;
  if (engagement.error) return <ErrorState onRetry={() => void engagement.refetch()} />;

  const d = engagement.data!;
  const completion = d.progressRecords
    ? Math.round((d.completedRecords / d.progressRecords) * 100)
    : 0;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Member profiles" value={d.profiles.length} />
        <MetricCard label="Goals selected" value={d.goalsSelected} />
        <MetricCard label="Notes written" value={d.notes} />
        <MetricCard label="Step completion rate" value={`${completion}%`} hint={`${d.completedRecords} of ${d.progressRecords} tracked steps`} />
      </div>

      <Panel title="Registrations over time" description="Last 30 days" source="live">
        <TrendChart data={signups.data ?? []} label="New registrations per day" />
      </Panel>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Members by business stage" source="live">
          <CategoryBars data={d.stageBreakdown} label="Members by business stage" />
        </Panel>
        <Panel title="Newest members" source="live">
          <RankedList
            rows={[...d.profiles]
              .sort((a, b) => b.created_at.localeCompare(a.created_at))
              .slice(0, 8)
              .map((p) => ({
                key: p.id,
                title: p.full_name ?? p.email ?? "Member",
                meta: p.business_stage ?? "Stage not set",
                value: new Date(p.created_at).toLocaleDateString(),
              }))}
            emptyLabel="No member profiles yet."
          />
        </Panel>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="Session duration" value="—" source="placeholder" hint="Requires product analytics instrumentation." />
        <MetricCard label="Retention (D30)" value="—" source="placeholder" hint="Requires event tracking." />
        <MetricCard label="Churn" value="—" source="placeholder" hint="Available once subscriptions ship." />
      </div>
    </div>
  );
}