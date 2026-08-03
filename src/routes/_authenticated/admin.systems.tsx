import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { systemsQuery } from "@/lib/queries/systems";

export const Route = createFileRoute("/_authenticated/admin/systems")({
  component: AdminSystems,
});

function AdminSystems() {
  const { data = [], isLoading, error, refetch } = useQuery(systemsQuery);

  if (isLoading) return <LoadingBlock label="Loading business systems" />;
  if (error) return <ErrorState onRetry={() => void refetch()} />;
  if (data.length === 0)
    return (
      <EmptyState
        title="No business systems yet"
        description="Guided systems and their ordered steps will be manageable here."
      />
    );

  return (
    <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {data.map((system) => (
        <article key={system.slug} className="rounded-2xl border border-border bg-background p-6 shadow-soft">
          <p className="text-xs font-medium uppercase tracking-wide text-primary">{system.difficulty}</p>
          <h2 className="mt-2 font-display text-base font-semibold text-ink">{system.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{system.summary}</p>
          <p className="mt-4 text-xs text-muted-foreground">
            {system.steps.length} steps · {system.estimatedTime}
          </p>
        </article>
      ))}
    </section>
  );
}