import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { AiSearchPanel } from "@/components/ai/AiSearchPanel";
import { CopilotChat } from "@/components/ai/CopilotChat";
import { InsightCards } from "@/components/ai/InsightCards";
import { RecommendationGrid } from "@/components/ai/RecommendationGrid";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { buildInsights, recommend } from "@/lib/ai/recommendations";
import { useCopilotContext } from "@/lib/ai/use-copilot-context";

const title = "AI Business Hub Copilot™ — AI Business Hub™";
const description =
  "Ask the copilot what to build next. Recommendations come from your own goals, systems and vault assets.";

export const Route = createFileRoute("/_authenticated/copilot")({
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
  component: CopilotPage,
});

function CopilotPage() {
  const { context, progress, isLoading, error } = useCopilotContext();
  const input = {
    assets: context.assets,
    systems: context.systems,
    goals: context.goals,
    favorites: context.favorites,
    progress,
  };

  return (
    <AppShell
      title="AI Business Hub Copilot™"
      description="Business-focused intelligence built on your goals, progress and content library."
    >
      {isLoading ? (
        <LoadingBlock label="Loading your business context" />
      ) : error ? (
        <ErrorState description="We couldn't load your copilot context. Please try again." />
      ) : (
        <div className="space-y-8">
          <InsightCards items={buildInsights(input)} />
          <CopilotChat context={context} />

          <section aria-labelledby="recommend-heading">
            <h2 id="recommend-heading" className="font-display text-lg font-semibold text-ink">
              Recommended for you
            </h2>
            <p className="mt-1 mb-4 text-sm text-muted-foreground">
              Sequenced from your active business system, favourites and progress.
            </p>
            <RecommendationGrid items={recommend(input, 4)} />
          </section>

          <AiSearchPanel context={context} />
        </div>
      )}
    </AppShell>
  );
}