import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { PromptBuilder } from "@/components/ai/PromptBuilder";

const title = "Prompt Builder — AI Business Hub™";
const description =
  "Build reliable AI prompts with the PROMPT+ methodology: purpose, role, objective, context, constraints and output format.";

export const Route = createFileRoute("/_authenticated/prompt-builder")({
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
  component: PromptBuilderPage,
});

function PromptBuilderPage() {
  return (
    <AppShell
      title="Prompt Builder"
      description="Turn a rough ask into a precise, reusable business prompt."
    >
      <PromptBuilder />
    </AppShell>
  );
}