import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { CategoryBars, DonutChart, MetricCard, Panel, RankedList } from "@/components/admin/OpsPrimitives";
import { assetStatusBreakdownQuery, publishingActivityQuery } from "@/lib/queries/admin";

export const Route = createFileRoute("/_authenticated/admin/analytics/content")({
  component: ContentAnalytics,
});

function ContentAnalytics() {
  const breakdown = useQuery(assetStatusBreakdownQuery);
  const activity = useQuery(publishingActivityQuery);

  if (breakdown.isLoading) return <LoadingBlock label="Loading content analytics" />;
  if (breakdown.error) return <ErrorState onRetry={() => void breakdown.refetch()} />;

  const status = breakdown.data?.status ?? [];
  const total = status.reduce((s, r) => s + r.value, 0);
  const published = status.find((s) => s.label === "Published")?.value ?? 0;
  const versions = activity.data?.versions ?? [];

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total assets" value={total} />
        <MetricCard label="Published" value={published} hint={`${total - published} in the pipeline`} />
        <MetricCard label="Categories" value={breakdown.data?.category.length ?? 0} />
        <MetricCard label="Version records" value={versions.length} hint="Most recent 25 entries" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Assets by workflow status" source="live">
          <DonutChart data={status} label="Assets by workflow status" />
        </Panel>
        <Panel title="Assets by category" source="live">
          <CategoryBars data={(breakdown.data?.category ?? []).slice(0, 8)} label="Assets by category" />
        </Panel>
      </div>

      <Panel title="Recent content updates" description="Latest asset versions" source="live">
        <RankedList
          rows={versions.slice(0, 8).map((v) => ({
            key: `${v.asset_id}-${v.version}`,
            title: v.change_summary,
            meta: `${v.asset_id} · v${v.version} · ${v.author_label}`,
            value: v.released_on,
          }))}
          emptyLabel="No version history recorded yet."
        />
      </Panel>
    </div>
  );
}