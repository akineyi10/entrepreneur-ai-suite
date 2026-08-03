import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Database, Layers, Users } from "lucide-react";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin", "counts"],
    queryFn: async () => {
      const [assets, systems, profiles] = await Promise.all([
        supabase.from("assets").select("id", { count: "exact", head: true }),
        supabase.from("business_systems").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
      ]);
      return {
        assets: assets.count ?? 0,
        systems: systems.count ?? 0,
        profiles: profiles.count ?? 0,
      };
    },
  });

  if (isLoading) return <LoadingBlock label="Loading admin metrics" />;
  if (error) return <ErrorState onRetry={() => void refetch()} />;

  const cards = [
    { label: "Assets in the vault", value: data?.assets ?? 0, icon: Database },
    { label: "Business systems", value: data?.systems ?? 0, icon: Layers },
    { label: "Member profiles", value: data?.profiles ?? 0, icon: Users },
  ];

  return (
    <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => (
        <article key={card.label} className="rounded-2xl border border-border bg-background p-6 shadow-soft">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <card.icon className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-4 font-display text-3xl font-semibold text-ink">{card.value}</p>
          <p className="mt-1 text-sm text-muted-foreground">{card.label}</p>
        </article>
      ))}
    </section>
  );
}