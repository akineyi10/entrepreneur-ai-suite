import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  BadgeCheck,
  Bot,
  CreditCard,
  Database,
  Download,
  Layers,
  Package,
  Repeat,
  UserPlus,
  Users,
} from "lucide-react";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { MetricCard, Panel, TrendChart } from "@/components/admin/OpsPrimitives";
import {
  downloadsSeriesQuery,
  executiveMetricsQuery,
  signupsSeriesQuery,
} from "@/lib/queries/admin";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data, isLoading, error, refetch } = useQuery(executiveMetricsQuery);
  const signups = useQuery(signupsSeriesQuery);
  const downloads = useQuery(downloadsSeriesQuery);

  if (isLoading) return <LoadingBlock label="Loading executive metrics" />;
  if (error) return <ErrorState onRetry={() => void refetch()} />;

  const m = data!;

  return (
    <div className="space-y-6">
      <section aria-label="Platform metrics" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total users" value={m.users} icon={Users} hint="Member profiles created" />
        <MetricCard
          label="Active users (7 days)"
          value={m.active7}
          icon={Activity}
          hint="Distinct members with progress activity"
        />
        <MetricCard
          label="Active users (30 days)"
          value={m.active30}
          icon={Activity}
          hint="Distinct members with progress activity"
        />
        <MetricCard
          label="New registrations (7 days)"
          value={m.newRegistrations7}
          icon={UserPlus}
          hint="Profiles created this week"
        />
        <MetricCard label="Products" value={m.products} icon={Package} hint="Catalog entries in the store" />
        <MetricCard
          label="Published assets"
          value={m.publishedAssets}
          icon={Database}
          hint={`${m.totalAssets} assets total across all workflow states`}
        />
        <MetricCard label="Business systems" value={m.systems} icon={Layers} hint="Guided end-to-end systems" />
        <MetricCard label="Downloads" value={m.downloads} icon={Download} hint="Recorded asset downloads" />
      </section>

      <section aria-label="Business performance" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Revenue (MRR)"
          value="$0"
          icon={CreditCard}
          source="placeholder"
          hint="Wired once a payment provider is connected in a later sprint."
        />
        <MetricCard
          label="Active subscriptions"
          value="—"
          icon={Repeat}
          source="placeholder"
          hint="Subscription billing is not enabled yet."
        />
        <MetricCard
          label="AI usage (tokens)"
          value="—"
          icon={Bot}
          source="placeholder"
          hint="Copilot runs on the deterministic demo provider."
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="New registrations" description="Last 30 days" source="live">
          {signups.isLoading ? (
            <LoadingBlock label="Loading registrations" />
          ) : (
            <TrendChart data={signups.data ?? []} label="New registrations per day" />
          )}
        </Panel>
        <Panel title="Download volume" description="Last 30 days" source="live">
          {downloads.isLoading ? (
            <LoadingBlock label="Loading downloads" />
          ) : (
            <TrendChart data={downloads.data ?? []} label="Downloads per day" />
          )}
        </Panel>
      </div>

      <section aria-label="Commerce snapshot" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="Entitlements granted" value={m.entitlements} icon={BadgeCheck} />
        <MetricCard label="Orders recorded" value={m.orders} icon={CreditCard} />
        <MetricCard label="Collections" value={m.collections} icon={Layers} />
      </section>
    </div>
  );
}