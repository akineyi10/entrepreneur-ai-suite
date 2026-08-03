import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";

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
  if (data.length === 0)
    return (
      <EmptyState
        title="No releases recorded"
        description="Release notes appear here as new product versions ship."
      />
    );

  return (
    <section
      aria-labelledby="admin-releases"
      className="overflow-hidden rounded-2xl border border-border bg-background shadow-soft"
    >
      <div className="border-b border-border px-5 py-4">
        <h2 id="admin-releases" className="font-display text-sm font-semibold text-ink">
          Releases
        </h2>
        <p className="text-xs text-muted-foreground">{data.length} published releases</p>
      </div>
      <ul className="divide-y divide-border">
        {data.map((r) => (
          <li key={`${r.product_slug}-${r.version}`} className="px-5 py-4">
            <div className="flex flex-wrap items-center gap-2 text-[0.7rem] text-muted-foreground">
              <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono">{r.product_slug}</span>
              <span className="rounded-md border border-border px-1.5 py-0.5">v{r.version}</span>
              <span>{r.released_on}</span>
            </div>
            <p className="mt-2 text-sm text-ink">{r.notes}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}