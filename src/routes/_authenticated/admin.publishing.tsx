import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock } from "lucide-react";
import { toast } from "sonner";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { MetricCard, Panel, RankedList } from "@/components/admin/OpsPrimitives";
import { assetStatusBreakdownQuery, publishingActivityQuery } from "@/lib/queries/admin";
import { assetsQuery } from "@/lib/queries/assets";
import { StatusBadge } from "@/components/vault/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ASSET_STATUSES, type AssetStatus } from "@/data/assets";
import {
  useRecordAssetVersion,
  useSetAssetOwnership,
  useSetAssetStatus,
  useBulkSetStatus,
} from "@/lib/queries/asset-admin";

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
  const assets = useQuery(assetsQuery);
  const setStatus = useSetAssetStatus();
  const setOwnership = useSetAssetOwnership();
  const recordVersion = useRecordAssetVersion();
  const bulkStatus = useBulkSetStatus();
  const [reviewer, setReviewer] = useState("");
  const [bulkStage, setBulkStage] = useState<AssetStatus>("Approved");

  const bulkTargets = useMemo(
    () => (assets.data ?? []).filter((a) => a.status === bulkStage).map((a) => a.id),
    [assets.data, bulkStage],
  );

  const runBulk = (status: AssetStatus) => {
    bulkStatus.mutate(
      { ids: bulkTargets, status },
      {
        onSuccess: (count) => toast.success(`${count} asset${count === 1 ? "" : "s"} → ${status}`),
        onError: (e) => toast.error("Bulk update failed", { description: (e as Error).message }),
      },
    );
  };

  const queue = useMemo(
    () =>
      (assets.data ?? [])
        .filter((a) => a.status === "Draft" || a.status === "In Review" || a.status === "Approved")
        .sort((a, b) => ASSET_STATUSES.indexOf(b.status) - ASSET_STATUSES.indexOf(a.status))
        .slice(0, 15),
    [assets.data],
  );

  const advance = (id: string, next: AssetStatus, version: string, author: string) => {
    setStatus.mutate(
      { id, status: next },
      {
        onSuccess: () => {
          toast.success(`${id} → ${next}`);
          if (next === "Published") {
            recordVersion.mutate({
              assetId: id,
              version,
              changeSummary: `Published ${id} at v${version}`,
              author,
            });
          }
        },
        onError: (e) => toast.error("Update failed", { description: (e as Error).message }),
      },
    );
  };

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

      <Panel
        title="Publish queue"
        description="Draft → In Review → Approved → Published. Assign a reviewer, then advance the state."
        source="live"
      >
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/40 p-3">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Bulk actions
          </span>
          <div className="flex flex-wrap gap-1.5">
            {ASSET_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={bulkStage === s}
                onClick={() => setBulkStage(s)}
                className={
                  bulkStage === s
                    ? "rounded-full border border-primary bg-primary px-3 py-1 text-xs font-medium text-primary-foreground"
                    : "rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground hover:text-ink"
                }
              >
                {s}
              </button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {bulkTargets.length} asset{bulkTargets.length === 1 ? "" : "s"} selected
          </span>
          <div className="ml-auto flex gap-2">
            <Button
              size="sm"
              className="rounded-lg"
              disabled={bulkTargets.length === 0 || bulkStatus.isPending}
              onClick={() => runBulk("Published")}
            >
              Publish all
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="rounded-lg"
              disabled={bulkTargets.length === 0 || bulkStatus.isPending}
              onClick={() => runBulk("Archived")}
            >
              Archive all
            </Button>
          </div>
        </div>
        <div className="mb-4 max-w-xs">
          <Input
            value={reviewer}
            onChange={(e) => setReviewer(e.target.value)}
            placeholder="Reviewer name to assign"
            aria-label="Reviewer name to assign"
            className="rounded-xl"
          />
        </div>
        {assets.isLoading ? (
          <LoadingBlock label="Loading publish queue" />
        ) : queue.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing waiting — every asset is published.</p>
        ) : (
          <ul className="space-y-2">
            {queue.map((asset) => {
              const next: AssetStatus =
                asset.status === "Draft"
                  ? "In Review"
                  : asset.status === "In Review"
                    ? "Approved"
                    : "Published";
              return (
                <li
                  key={asset.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
                >
                  <div className="min-w-0">
                    <Link
                      to="/vault/$assetId"
                      params={{ assetId: asset.id }}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      {asset.id} · {asset.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      v{asset.version} · Author {asset.author ?? "Unassigned"} · Reviewer{" "}
                      {asset.reviewer ?? "Unassigned"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={asset.status} />
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-lg"
                      disabled={!reviewer.trim() || setOwnership.isPending}
                      onClick={() =>
                        setOwnership.mutate(
                          { id: asset.id, reviewer: reviewer.trim() },
                          {
                            onSuccess: () => toast.success(`Reviewer set for ${asset.id}`),
                            onError: (e) =>
                              toast.error("Update failed", { description: (e as Error).message }),
                          },
                        )
                      }
                    >
                      Assign reviewer
                    </Button>
                    <Button
                      size="sm"
                      className="rounded-lg"
                      disabled={setStatus.isPending}
                      onClick={() =>
                        advance(asset.id, next, asset.version, asset.author ?? "Content team")
                      }
                    >
                      Move to {next}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-lg"
                      onClick={() =>
                        setStatus.mutate(
                          { id: asset.id, status: "Archived" },
                          { onSuccess: () => toast.success(`${asset.id} archived`) },
                        )
                      }
                    >
                      Archive
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}