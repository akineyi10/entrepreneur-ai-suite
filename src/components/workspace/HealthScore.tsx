import { useAuth } from "@/hooks/use-auth";
import { useFavorites, useGoals, useNotes, useProgress } from "@/lib/queries/user-data";
import { ProgressRing } from "./ProgressRing";

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function HealthScore() {
  const { profile } = useAuth();
  const { ids: favorites } = useFavorites();
  const { notes } = useNotes();
  const { goals } = useGoals();
  const { records } = useProgress();

  const profileFields = [
    profile?.full_name,
    profile?.business_name,
    profile?.industry,
    profile?.business_stage,
    profile?.primary_goal,
  ].filter(Boolean).length;

  const selectedGoals = goals.filter((g) => g.selected);
  const goalProgress =
    selectedGoals.length > 0
      ? selectedGoals.reduce((sum, g) => sum + g.progress, 0) / selectedGoals.length
      : 0;
  const systemRecords = records.filter((r) => r.entity_type === "system");
  const assetRecords = records.filter((r) => r.entity_type === "asset");

  const healthCategories = [
    { label: "Business profile", score: clamp((profileFields / 5) * 100) },
    { label: "Goals set", score: clamp((selectedGoals.length / 3) * 100) },
    { label: "Goal progress", score: clamp(goalProgress) },
    { label: "Systems in motion", score: clamp((systemRecords.length / 3) * 100) },
    { label: "Assets worked through", score: clamp((assetRecords.length / 10) * 100) },
    { label: "Saved resources", score: clamp((favorites.length / 10) * 100) },
    { label: "Working notes", score: clamp((notes.length / 5) * 100) },
  ];

  const healthScore = clamp(
    healthCategories.reduce((sum, c) => sum + c.score, 0) / healthCategories.length,
  );

  return (
    <section
      aria-labelledby="health-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <h2 id="health-heading" className="text-lg font-semibold text-ink">
        Business health score
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Calculated from your profile, goals, systems, assets, and notes.
      </p>

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
        <ProgressRing value={healthScore} label="Business health score" caption="overall" />
        <ul className="w-full flex-1 space-y-3">
          {healthCategories.map((c) => (
            <li key={c.label}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-ink">{c.label}</span>
                <span className="text-muted-foreground">{c.score}%</span>
              </div>
              <div
                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted"
                role="img"
                aria-label={`${c.label}: ${c.score}%`}
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-700 motion-reduce:transition-none"
                  style={{ width: `${c.score}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
