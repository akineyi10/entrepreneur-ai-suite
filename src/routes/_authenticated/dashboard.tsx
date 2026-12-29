import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bot, CalendarCheck, CheckCircle2, Compass, Gauge, Star, Target } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { BusinessLifecycle } from "@/components/shared/BusinessLifecycle";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { assets } from "@/data/assets";
import { journeyDays } from "@/data/success";
import { useAuth } from "@/hooks/use-auth";
import { useJourney } from "@/lib/success/use-journey";
import { NextActionCard } from "@/components/activation/NextActionCard";
import { useActivationState, useBusinessOutputs } from "@/lib/activation/use-activation";
import { goalLabel } from "@/lib/activation/catalog";
import { useFavorites, useGoals, useProgress } from "@/lib/queries/user-data";

const title = "Dashboard — AI Business Hub™";
const description = "Your next action, guided journey, goals, resources and progress in one place.";

export const Route = createFileRoute("/_authenticated/dashboard")({
  validateSearch: (search: Record<string, unknown>): { view?: string } => typeof search["view"] === "string" ? { view: search["view"] } : {},
  head: () => ({ meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }] }),
  component: DashboardPage,
});

const goalLabels: Record<string, string> = {
  "start-a-business": "Start a Business", "grow-revenue": "Grow Revenue", "build-my-brand": "Build Your Brand", "automate-your-business": "Automate Work", "scale-operations": "Scale Operations",
};

function DashboardPage() {
  const { displayName, profile } = useAuth();
  const activation = useActivationState();
  const roadmap = activation.roadmap;
  const outputs = useBusinessOutputs();
  const goals = useGoals();
  const progress = useProgress();
  const favorites = useFavorites();
  const journey = useJourney();
  const completedAssets = progress.records.filter((record) => record.entity_type === "asset" && (record.status === "completed" || record.progress >= 100));
  const recentRecords = [...progress.records].sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  const recentAssetIds = recentRecords.filter((record) => record.entity_type === "asset").map((record) => record.entity_id);
  const recommendedIds = [...recentAssetIds, ...favorites.ids, ...journeyDays.map((day) => day.assetId)];
  const recommended = Array.from(new Set(recommendedIds)).map((id) => assets.find((asset) => asset.id === id)).filter((asset): asset is (typeof assets)[number] => Boolean(asset)).slice(0, 6);
  const latest = recentRecords[0];
  const latestAsset = latest?.entity_type === "asset" ? assets.find((asset) => asset.id === latest.entity_id) : undefined;
  const firstName = displayName.split(" ")[0] || "there";

  if (goals.isLoading || progress.isLoading || favorites.isLoading) return <AppShell title="Your dashboard" description="Preparing your next action."><LoadingBlock label="Loading your workspace" /></AppShell>;
  if (goals.error || progress.error || favorites.error) return <AppShell title="Your dashboard" description="Your guided business workspace."><ErrorState onRetry={() => { void goals.save.reset(); void window.location.reload(); }} /></AppShell>;

  return (
    <AppShell title={`Welcome back, ${firstName}`} description="Your next action and the resources that support it.">
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        {!activation.setupComplete ? (
          <section aria-labelledby="next-action" className="bg-ink p-7 shadow-soft">
            <p className="text-xs font-semibold uppercase text-sky">Start here</p>
            <h2 id="next-action" className="mt-3 text-2xl font-semibold text-background">Complete your business setup</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-background/75">Tell us a little about your business so AI Business Hub can build your personalised roadmap. It takes a few minutes.</p>
            <Button asChild variant="secondary" className="mt-6"><Link to="/setup">Continue setup<ArrowRight className="size-4" aria-hidden="true" /></Link></Button>
          </section>
        ) : roadmap.current ? (
          <NextActionCard milestone={roadmap.current} position={roadmap.current.position + 1} total={roadmap.total} />
        ) : (
          <section aria-labelledby="next-action" className="bg-ink p-7 shadow-soft">
            <p className="text-xs font-semibold uppercase text-sky">Your roadmap</p>
            <h2 id="next-action" className="mt-3 text-2xl font-semibold text-background">{roadmap.roadmap ? "Roadmap complete" : "Create your roadmap"}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-background/75">{roadmap.roadmap ? "Every milestone on this roadmap is done. Choose a new primary goal when you're ready." : "Choose your primary goal and we'll sequence the milestones and resources for it."}</p>
            <Button asChild variant="secondary" className="mt-6"><Link to={roadmap.roadmap ? "/roadmap" : "/setup"}>{roadmap.roadmap ? "Open my roadmap" : "Create my roadmap"}<ArrowRight className="size-4" aria-hidden="true" /></Link></Button>
          </section>
        )}
        <section aria-labelledby="continue-heading" className="border border-border bg-background p-6 shadow-soft"><h2 id="continue-heading" className="text-lg font-semibold text-ink">Continue where you left off</h2>{latestAsset ? <><p className="mt-4 text-sm font-semibold text-ink">{latestAsset.title}</p><p className="mt-1 text-sm text-muted-foreground">{latest?.progress ?? 0}% complete</p><Progress value={latest?.progress ?? 0} className="mt-3 h-1.5" /><Button asChild variant="outline" className="mt-5"><Link to="/vault/$assetId" params={{ assetId: latestAsset.id }}>Continue resource</Link></Button></> : <><p className="mt-3 text-sm text-muted-foreground">No active resource yet. Start with the guided journey to create your first progress record.</p><Button asChild variant="outline" className="mt-5"><Link to="/journey">Start Journey</Link></Button></>}</section>
      </div>

      {roadmap.roadmap ? (
        <section aria-labelledby="roadmap-heading" className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase text-primary">{goalLabel(roadmap.roadmap.goal_id)}</p>
              <h2 id="roadmap-heading" className="mt-1 text-xl font-semibold text-ink">Your roadmap</h2>
            </div>
            <p className="text-sm text-muted-foreground">{roadmap.completed} of {roadmap.total} milestones completed · {roadmap.percent}%</p>
          </div>
          <Progress value={roadmap.percent} className="mt-3 h-1.5" aria-label={`Roadmap progress: ${roadmap.percent}% complete`} />
          <ol className="mt-4 grid gap-2 sm:grid-cols-2">
            {roadmap.milestones.map((milestone) => {
              const done = milestone.status === "completed";
              const active = roadmap.current?.id === milestone.id;
              return (
                <li key={milestone.id}>
                  <Link to="/roadmap/$milestoneId" params={{ milestoneId: milestone.id }} className={`flex items-center gap-3 border p-3 text-sm transition-colors ${active ? "border-primary bg-primary/5 text-primary" : "border-border bg-background text-ink hover:border-primary/40"}`}>
                    {done ? <CheckCircle2 className="size-4 text-success" aria-hidden="true" /> : <Target className="size-4 text-muted-foreground" aria-hidden="true" />}
                    <span className="min-w-0 truncate font-medium">{milestone.position + 1}. {milestone.title}</span>
                    <span className="ml-auto shrink-0 text-xs text-muted-foreground">{done ? "Completed" : active ? "Current" : "Not started"}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <Link to="/roadmap" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">View full roadmap</Link>
        </section>
      ) : null}

      {outputs.outputs.length > 0 ? (
        <section aria-labelledby="outputs-heading" className="mt-8">
          <div className="flex items-end justify-between gap-4">
            <h2 id="outputs-heading" className="text-xl font-semibold text-ink">Recent business outputs</h2>
            <Link to="/my-business" className="text-sm font-semibold text-primary hover:underline">My Business</Link>
          </div>
          <ul className="mt-4 grid gap-3 md:grid-cols-3">
            {outputs.outputs.slice(0, 3).map((output) => (
              <li key={output.id} className="border border-border bg-background p-4">
                <p className="text-sm font-semibold text-ink">{output.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{output.output_type} · updated {new Date(output.updated_at).toLocaleDateString()}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="journey-heading" className="mt-8 border-y border-border py-7"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase text-primary">Your journey</p><h2 id="journey-heading" className="mt-1 text-xl font-semibold text-ink">Start → Plan → Build → Grow → Automate → Measure</h2></div><p className="text-sm text-muted-foreground">{journey.completed} of {journey.total} onboarding days complete</p></div><div className="mt-6"><BusinessLifecycle compact /></div><Progress value={journey.percent} className="mt-6 h-1.5" /></section>

      <section aria-labelledby="copilot-heading" className="mt-8 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center"><div><Bot className="size-5 text-primary" aria-hidden="true" /><h2 id="copilot-heading" className="mt-3 text-xl font-semibold text-ink">Need help choosing the next move?</h2><p className="mt-2 max-w-2xl text-sm text-muted-foreground">AI Copilot uses your selected goals, saved resources and progress to help you understand options and plan your next action.</p></div><Button asChild><Link to="/copilot">Ask AI Copilot<ArrowRight className="size-4" aria-hidden="true" /></Link></Button></section>

      <section aria-labelledby="resources-heading" className="mt-8"><div className="flex items-end justify-between"><h2 id="resources-heading" className="text-xl font-semibold text-ink">Recommended resources</h2><Link to="/vault" className="text-sm font-semibold text-primary hover:underline">Explore the Vault</Link></div>{recommended.length > 0 ? <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{recommended.map((asset) => <li key={asset.id}><Link to="/vault/$assetId" params={{ assetId: asset.id }} className="block h-full border border-border bg-background p-5 hover:border-primary/40"><span className="text-xs text-muted-foreground">{asset.type} · {asset.id}</span><h3 className="mt-2 text-sm font-semibold text-ink">{asset.title}</h3><p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{asset.summary}</p></Link></li>)}</ul> : <div className="mt-4 border border-dashed border-border p-6 text-sm text-muted-foreground">Choose a goal or begin the 7-Day Journey to receive relevant resources.</div>}</section>

      <section aria-labelledby="progress-heading" className="mt-8 border-t border-border pt-7"><h2 id="progress-heading" className="text-xl font-semibold text-ink">Progress</h2><dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><div className="border-l-2 border-primary pl-4"><dt className="text-xs text-muted-foreground">Journey</dt><dd className="mt-1 text-xl font-semibold text-ink">{journey.percent}%</dd></div><div className="border-l-2 border-sky pl-4"><dt className="text-xs text-muted-foreground">Active goals</dt><dd className="mt-1 text-xl font-semibold text-ink">{goals.goals.filter((goal) => goal.selected).length}</dd></div><div className="border-l-2 border-success pl-4"><dt className="text-xs text-muted-foreground">Completed resources</dt><dd className="mt-1 text-xl font-semibold text-ink">{completedAssets.length}</dd></div><div className="border-l-2 border-border pl-4"><dt className="text-xs text-muted-foreground">Saved resources</dt><dd className="mt-1 text-xl font-semibold text-ink">{favorites.ids.length}</dd></div></dl><div className="mt-5 flex flex-wrap gap-3"><Button asChild variant="outline"><Link to="/goals"><Target className="size-4" aria-hidden="true" />Goals &amp; Progress</Link></Button><Button asChild variant="outline"><Link to="/journey"><CalendarCheck className="size-4" aria-hidden="true" />My Journey</Link></Button><Button asChild variant="outline"><Link to="/business-systems"><Compass className="size-4" aria-hidden="true" />Business Systems</Link></Button><Button asChild variant="outline"><Link to="/idea-validator"><Gauge className="size-4" aria-hidden="true" />Idea Validator</Link></Button>{favorites.ids.length > 0 && <Button asChild variant="outline"><Link to="/vault" search={{ view: "favorites" }}><Star className="size-4" aria-hidden="true" />Saved Resources</Link></Button>}</div></section>
      {journey.percent >= 100 && <p className="mt-6 flex items-center gap-2 text-sm text-success"><CheckCircle2 className="size-4" aria-hidden="true" />Your 7-Day Journey is complete.</p>}
    </AppShell>
  );
}