import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, RotateCcw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { MetricCard, Panel } from "@/components/admin/OpsPrimitives";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
const SCHEDULED = [
  { product: "starter-system", version: "2.1", window: "Next Monday", notes: "Refreshed positioning worksheets and a new pricing calculator." },
  { product: "launch-kit", version: "1.3", window: "In two weeks", notes: "Adds the 14-day launch runway checklist." },
];


export const Route = createFileRoute("/_authenticated/admin/releases")({
  component: AdminReleases,
});

interface ReleaseRow {
  product_slug: string;
  version: string;
  released_on: string;
  notes: string;
}

function AdminReleases() {
  const { data = [], isLoading, error, refetch } = useQuery({
    queryKey: ["admin", "releases"],
    queryFn: async (): Promise<ReleaseRow[]> => {
      const { data, error } = await supabase
        .from("product_releases")
        .select("product_slug,version,released_on,notes")
        .order("released_on", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  if (isLoading) return <LoadingBlock label="Loading releases" />;
  if (error) return <ErrorState onRetry={() => void refetch()} />;

  const products = new Set(data.map((r) => r.product_slug)).size;
  const latest = data[0];

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Published releases" value={data.length} />
        <MetricCard label="Products with releases" value={products} />
        <MetricCard
          label="Latest release"
          value={latest ? `v${latest.version}` : "—"}
          hint={latest ? latest.product_slug : "No releases yet"}
        />
        <MetricCard label="Scheduled releases" value={SCHEDULED.length} source="placeholder" hint="Planning board only" />
      </div>

      <Panel title="Version history" description={`${data.length} published releases`} source="live">
        {data.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Release notes appear here as new product versions ship.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {data.map((r) => (
              <li key={`${r.product_slug}-${r.version}`} className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[0.7rem] text-muted-foreground">
                    <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono">{r.product_slug}</span>
                    <span className="rounded-md border border-border px-1.5 py-0.5">v{r.version}</span>
                    <span>{r.released_on}</span>
                  </div>
                  <p className="mt-2 text-sm text-ink">{r.notes}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  onClick={() =>
                    toast.info("Rollback is a placeholder", {
                      description: `Rolling back ${r.product_slug} to a previous version ships with release automation.`,
                    })
                  }
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Roll back
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Scheduled releases" description="Planned version windows" source="placeholder">
        <ul className="space-y-3">
          {SCHEDULED.map((s) => (
            <li key={`${s.product}-${s.version}`} className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CalendarClock className="size-4.5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-medium text-ink">
                  {s.product} v{s.version}
                </p>
                <p className="text-xs text-muted-foreground">
                  {s.window} · {s.notes}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}