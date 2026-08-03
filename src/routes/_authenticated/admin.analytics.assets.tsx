import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { DonutChart, MetricCard, Panel, RankedList } from "@/components/admin/OpsPrimitives";
import { assetEngagementQuery, assetStatusBreakdownQuery } from "@/lib/queries/admin";

export const Route = createFileRoute("/_authenticated/admin/analytics/assets")({
  component: AssetAnalytics,
});

const DEMO_SEARCH_TERMS = [
  { term: "offer positioning", count: 148 },
  { term: "launch checklist", count: 121 },
  { term: "pricing framework", count: 96 },
  { term: "automation map", count: 74 },
  { term: "content engine", count: 61 },
];

function AssetAnalytics() {
  const engagement = useQuery(assetEngagementQuery);
  const breakdown = useQuery(assetStatusBreakdownQuery);

  if (engagement.isLoading || breakdown.isLoading) return <LoadingBlock label="Loading asset analytics" />;
  if (engagement.error || breakdown.error)
    return <ErrorState onRetry={() => void engagement.refetch()} />;

  const rows = engagement.data ?? [];
  const totalViews = rows.reduce((s, r) => s + r.views, 0);
  const totalFavorites = rows.reduce((s, r) => s + r.favorites, 0);
  const totalDownloads = rows.reduce((s, r) => s + r.downloads, 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Assets tracked" value={rows.length} />
        <MetricCard label="Asset views" value={totalViews} hint="Recently-viewed records" />
        <MetricCard label="Favourites" value={totalFavorites} />
        <MetricCard label="Asset downloads" value={totalDownloads} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Top performing assets" description="Weighted by favourites, downloads and views" source="live">
          <RankedList
            rows={rows.slice(0, 8).map((r) => ({
              key: r.id,
              title: r.title,
              meta: `${r.type} · ${r.status} · v${r.version}`,
              value: r.score,
            }))}
          />
        </Panel>
        <Panel title="Assets by type" source="live">
          <DonutChart data={breakdown.data?.type ?? []} label="Assets by type" />
        </Panel>
      </div>

      <Panel
        title="Top search terms"
        description="Illustrative sample until search telemetry is captured"
        source="placeholder"
      >
        <RankedList
          rows={DEMO_SEARCH_TERMS.map((t) => ({ key: t.term, title: t.term, value: t.count }))}
        />
      </Panel>
    </div>
  );
}