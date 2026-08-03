import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Clock, Download, Star, Vault } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { assetCounts, assets } from "@/data/assets";
import { useFavorites } from "@/lib/favorites";

const title = "Member Dashboard — AI Business Hub™";
const description =
  "Your AI Business Hub workspace: continue learning, jump back into recent assets, and open the Master Asset Vault.";

export const Route = createFileRoute("/dashboard")({
  validateSearch: (search: Record<string, unknown>) => ({
    view: typeof search["view"] === "string" ? (search["view"] as string) : undefined,
  }),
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

function DashboardPage() {
  const favorites = useFavorites();
  const total = assets.length;

  const stats = [
    { label: "Assets available", value: String(total), icon: Vault },
    { label: "Frameworks", value: String(assetCounts.Framework), icon: BookOpen },
    { label: "Favorites saved", value: String(favorites.length), icon: Star },
    { label: "Downloads (demo)", value: "6", icon: Download },
  ];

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
      <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
        <span className="size-1.5 rounded-full bg-sky" aria-hidden="true" />
        Demo data — nothing here is connected to a live account
      </p>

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

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <section
          aria-labelledby="continue-heading"
          className="rounded-2xl border border-border bg-background p-6 shadow-soft"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 id="continue-heading" className="text-lg font-semibold text-ink">
              Continue learning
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
    </AppShell>
  );
}