import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  Download,
  Lightbulb,
  Search,
  Sparkles,
  Star,
  Vault,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { InsightCards } from "@/components/ai/InsightCards";
import { RecommendationGrid } from "@/components/ai/RecommendationGrid";
import { AssetActivityWidgets } from "@/components/vault/AssetActivityWidgets";
import { buildInsights, recommend } from "@/lib/ai/recommendations";
import { useCopilotContext } from "@/lib/ai/use-copilot-context";
import { AiCoachPanel } from "@/components/workspace/AiCoachPanel";
import { BusinessRoadmap } from "@/components/workspace/BusinessRoadmap";
import { BusinessSnapshot } from "@/components/workspace/BusinessSnapshot";
import { HealthScore } from "@/components/workspace/HealthScore";
import { NotesPanel } from "@/components/workspace/NotesPanel";
import { ProgressTracking } from "@/components/workspace/ProgressTracking";
import { TodaysFocus } from "@/components/workspace/TodaysFocus";
import { useAuth } from "@/hooks/use-auth";
import { useAchievementEngine } from "@/lib/success/use-achievement-engine";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { assetCounts, assets } from "@/data/assets";
import { businessSystems } from "@/data/systems";
import { downloads } from "@/data/workspace";
import { useFavorites } from "@/lib/queries/user-data";

const title = "Member Dashboard — AI Business Hub™";
const description =
  "Your AI Business Hub workspace: continue learning, jump back into recent assets, and open the Master Asset Vault.";

export const Route = createFileRoute("/_authenticated/dashboard")({
  validateSearch: (search: Record<string, unknown>): { view?: string } =>
    typeof search["view"] === "string" ? { view: search["view"] } : {},
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

const continueLearning = [
  { id: "FW-001", progress: 65, note: "Step 4 of 6 · Implement" },
  { id: "FW-002", progress: 30, note: "Step 2 of 5 · Understand" },
  { id: "WS-001", progress: 80, note: "Section 4 of 5" },
];

const activity = [
  { label: "Opened", target: "PROMPT+ Framework™", when: "12 minutes ago" },
  { label: "Downloaded", target: "Offer Positioning Worksheet", when: "Yesterday" },
  { label: "Favorited", target: "Content Engine Prompt Pack", when: "2 days ago" },
  { label: "Completed", target: "A.I.M. Framework™ — Assess", when: "4 days ago" },
];

const activeSystem = businessSystems[0]!;

const workspace = [
  { label: "Current goal", value: "Launch the first paid offer" },
  { label: "Active system", value: activeSystem.title },
  { label: "Completion", value: `${activeSystem.progress}%` },
  { label: "Last activity", value: "12 minutes ago" },
];

const quickActions = [
  { label: "Search the Vault", to: "/vault" as const, icon: Search },
  { label: "Browse systems", to: "/business-systems" as const, icon: Compass },
  { label: "Open frameworks", to: "/vault" as const, icon: BookOpen },
  { label: "View favorites", to: "/vault" as const, icon: Star },
];

function DashboardPage() {
  const { ids: favorites } = useFavorites();
  const { context, progress } = useCopilotContext();
  const aiInput = {
    assets: context.assets,
    systems: context.systems,
    goals: context.goals,
    favorites: context.favorites,
    progress,
  };
  const total = assets.length;
  const recentlyAdded = [...assets]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4);
  const nextStep = activeSystem.steps[2]!;

  const stats = [
    { label: "Assets available", value: String(total), icon: Vault },
    { label: "Frameworks", value: String(assetCounts.Framework), icon: BookOpen },
    { label: "Favorites saved", value: String(favorites.length), icon: Star },
    { label: "Downloads (demo)", value: "6", icon: Download },
  ];

  const { profile } = useAuth();
  const { unlockedCount, total: totalBadges } = useAchievementEngine();
  const onboarded = Boolean(profile?.onboarding_completed_at);

  return (
    <AppShell
      title="Welcome back, founder"
      description="Here is where you left off across your AI systems."
      actions={
        <Button asChild className="hidden rounded-xl sm:inline-flex">
          <Link to="/vault">Open the Vault</Link>
        </Button>
      }
    >
      {onboarded ? null : (
        <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-brand-soft/60 p-5 shadow-soft">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">
              Personalise your workspace
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Three quick questions and we'll sequence your roadmap, journey and recommendations.
            </p>
          </div>
          <Button asChild className="rounded-xl">
            <Link to="/onboarding">
              Start onboarding
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </section>
      )}

      <div className="mb-8">
        <TodaysFocus />
      </div>

      <section
        aria-labelledby="badges-heading"
        className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-background p-5 shadow-soft"
      >
        <div>
          <h2 id="badges-heading" className="font-display text-base font-semibold text-ink">
            Achievements
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {unlockedCount} of {totalBadges} badges earned so far.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-xl">
          <Link to="/achievements">
            View achievements
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </section>

      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">
          Workspace summary
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-border bg-background p-5 shadow-soft">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <s.icon className="size-4.5" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-2xl font-semibold text-ink">{s.value}</p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="insights-heading" className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="insights-heading" className="font-display text-lg font-semibold text-ink">
            Copilot insights
          </h2>
          <Link to="/copilot" className="rounded-md text-sm font-medium text-primary hover:underline">
            Open the copilot
          </Link>
        </div>
        <div className="mt-4">
          <InsightCards items={buildInsights(aiInput)} />
        </div>
        <div className="mt-4">
          <RecommendationGrid items={recommend(aiInput, 2)} />
        </div>
      </section>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_1.15fr]">
        <BusinessSnapshot />
        <HealthScore />
      </div>

      <div className="mt-8">
        <BusinessRoadmap />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <section
          aria-labelledby="continue-heading"
          className="rounded-2xl border border-border bg-background p-6 shadow-soft"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 id="continue-heading" className="text-lg font-semibold text-ink">
              Continue building
            </h2>
            <Link
              to="/vault"
              className="rounded-md text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <ul className="mt-5 space-y-4">
            {continueLearning.map((c) => {
              const asset = assets.find((a) => a.id === c.id);
              if (!asset) return null;
              return (
                <li key={c.id} className="rounded-2xl border border-border p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.7rem] text-muted-foreground">
                      {asset.id}
                    </span>
                    <Link
                      to="/vault/$assetId"
                      params={{ assetId: asset.id }}
                      className="rounded-md text-sm font-semibold text-ink hover:text-primary"
                    >
                      {asset.title}
                    </Link>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{c.note}</p>
                  <Progress value={c.progress} className="mt-3 h-1.5" />
                  <Link
                    to="/vault/$assetId"
                    params={{ assetId: asset.id }}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-primary hover:underline"
                  >
                    Resume
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="space-y-6">
          <section
            aria-labelledby="workspace-heading"
            className="rounded-2xl border border-border bg-background p-6 shadow-soft"
          >
            <h2 id="workspace-heading" className="text-lg font-semibold text-ink">
              My workspace
            </h2>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              {workspace.map((w) => (
                <div key={w.label} className="rounded-xl border border-border p-4">
                  <dt className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    {w.label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-ink">{w.value}</dd>
                </div>
              ))}
            </dl>
            <Progress
              value={activeSystem.progress}
              aria-label="Active system completion"
              className="mt-4 h-1.5"
            />
            <Button variant="outline" asChild className="mt-5 w-full rounded-xl">
              <Link to="/business-systems">Open business systems</Link>
            </Button>
          </section>

          <section
            aria-labelledby="next-step-heading"
            className="rounded-2xl border border-border bg-ink p-6 shadow-soft"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-background/10 text-background">
              <Lightbulb className="size-4.5" aria-hidden="true" />
            </span>
            <h2 id="next-step-heading" className="mt-4 text-lg font-semibold text-background">
              Recommended next step
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-background/75">
              Continue <span className="font-semibold text-background">{activeSystem.title}</span> with{" "}
              {nextStep.label} to define who the offer is actually for.
            </p>
            <Button asChild variant="secondary" className="mt-5 rounded-xl">
              <Link to="/vault/$assetId" params={{ assetId: nextStep.assetId }}>
                {nextStep.label}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </section>

          <section
            aria-labelledby="activity-heading"
            className="rounded-2xl border border-border bg-background p-6 shadow-soft"
          >
            <h2 id="activity-heading" className="text-lg font-semibold text-ink">
              Recent activity
            </h2>
            <ul className="mt-5 space-y-4">
              {activity.map((a) => (
                <li key={a.target} className="flex gap-3">
                  <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <Clock className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-ink">
                      <span className="font-semibold">{a.label}</span> {a.target}
                    </p>
                    <p className="text-xs text-muted-foreground">{a.when}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section aria-labelledby="asset-activity-heading" className="mt-8">
        <h2 id="asset-activity-heading" className="sr-only">
          Your assets
        </h2>
        <AssetActivityWidgets />
      </section>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <section
          aria-labelledby="recent-added-heading"
          className="rounded-2xl border border-border bg-background p-6 shadow-soft"
        >
          <h2 id="recent-added-heading" className="text-lg font-semibold text-ink">
            Recently added
          </h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {recentlyAdded.map((a) => (
              <li key={a.id}>
                <Link
                  to="/vault/$assetId"
                  params={{ assetId: a.id }}
                  className="flex h-full flex-col rounded-xl border border-border p-4 transition-colors hover:border-primary/40 hover:bg-muted/50"
                >
                  <span className="flex items-center gap-2 text-[0.7rem] text-muted-foreground">
                    <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono">{a.id}</span>
                    <span className="rounded-md bg-primary/10 px-1.5 py-0.5 font-medium text-primary">
                      {a.type}
                    </span>
                  </span>
                  <span className="mt-2 text-sm font-semibold text-ink">{a.title}</span>
                  <span className="mt-1 text-xs text-muted-foreground">Updated {a.updatedAt}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="quick-actions-heading"
          className="rounded-2xl border border-border bg-background p-6 shadow-soft"
        >
          <h2 id="quick-actions-heading" className="text-lg font-semibold text-ink">
            Quick actions
          </h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {quickActions.map((qa) => (
              <li key={qa.label}>
                <Link
                  to={qa.to}
                  className="flex min-h-11 items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-muted/50"
                >
                  <qa.icon className="size-4 text-primary" aria-hidden="true" />
                  {qa.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Demo actions — nothing is saved to an account.
          </p>
        </section>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <AiCoachPanel />
        <div className="grid gap-6">
          <section
            aria-labelledby="downloads-heading"
            className="rounded-2xl border border-border bg-background p-6 shadow-soft"
          >
            <h2 id="downloads-heading" className="text-lg font-semibold text-ink">
              Downloads
            </h2>
            <ul className="mt-5 space-y-3">
              {downloads.map((d) => {
                const asset = assets.find((a) => a.id === d.id);
                if (!asset) return null;
                return (
                  <li key={d.id}>
                    <Link
                      to="/vault/$assetId"
                      params={{ assetId: d.id }}
                      className="flex min-h-11 items-center gap-3 rounded-xl border border-border px-4 py-3 transition-colors hover:border-primary/40 hover:bg-muted/50"
                    >
                      <Download className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">
                          {asset.title}
                        </span>
                        <span className="block text-xs text-muted-foreground">{d.when}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section
            aria-labelledby="favorites-heading"
            className="rounded-2xl border border-border bg-background p-6 shadow-soft"
          >
            <h2 id="favorites-heading" className="text-lg font-semibold text-ink">
              Favorites
            </h2>
            {favorites.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-border p-5 text-sm text-muted-foreground">
                No favorites yet. Star an asset in the Vault to pin it here.
              </p>
            ) : (
              <ul className="mt-5 space-y-3">
                {favorites.map((id) => {
                  const asset = assets.find((a) => a.id === id);
                  if (!asset) return null;
                  return (
                    <li key={id}>
                      <Link
                        to="/vault/$assetId"
                        params={{ assetId: id }}
                        className="flex min-h-11 items-center gap-3 rounded-xl border border-border px-4 py-3 transition-colors hover:border-primary/40 hover:bg-muted/50"
                      >
                        <Star className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        <span className="truncate text-sm font-medium text-ink">{asset.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>

      <div className="mt-8 space-y-6">
        <ProgressTracking />
        <NotesPanel compact />
      </div>
    </AppShell>
  );
}