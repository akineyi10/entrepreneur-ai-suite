import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { CategoryBars, MetricCard, Panel, RankedList } from "@/components/admin/OpsPrimitives";
import { productPerformanceQuery } from "@/lib/queries/admin";

export const Route = createFileRoute("/_authenticated/admin/analytics/")({
  component: ProductAnalytics,
});

function ProductAnalytics() {
  const { data = [], isLoading, error, refetch } = useQuery(productPerformanceQuery);

  if (isLoading) return <LoadingBlock label="Loading product analytics" />;
  if (error) return <ErrorState onRetry={() => void refetch()} />;

  const owners = data.reduce((sum, p) => sum + p.owners, 0);
  const downloads = data.reduce((sum, p) => sum + p.downloads, 0);
  const free = data.filter((p) => p.accessType === "Free").length;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Products live" value={data.length} />
        <MetricCard label="Entitlements granted" value={owners} />
        <MetricCard label="Product downloads" value={downloads} />
        <MetricCard label="Conversion rate" value="—" source="placeholder" hint="Requires checkout analytics." />
      </div>

      <Panel title="Owners per product" description="Entitlements grouped by catalog item" source="live">
        <CategoryBars
          data={data.map((p) => ({ label: p.title, value: p.owners }))}
          label="Owners per product"
        />
      </Panel>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Top products by downloads" source="live">
          <RankedList
            rows={[...data]
              .sort((a, b) => b.downloads - a.downloads)
              .slice(0, 6)
              .map((p) => ({
                key: p.slug,
                title: p.title,
                meta: `${p.accessType} · v${p.version}`,
                value: p.downloads,
              }))}
          />
        </Panel>
        <Panel title="Catalog mix" description={`${free} free · ${data.length - free} premium`} source="live">
          <RankedList
            rows={[...data]
              .sort((a, b) => b.orders - a.orders)
              .slice(0, 6)
              .map((p) => ({
                key: p.slug,
                title: p.title,
                meta: `${p.owners} owners`,
                value: `${p.orders} orders`,
              }))}
            emptyLabel="No orders recorded yet."
          />
        </Panel>
      </div>
    </div>
  );
}