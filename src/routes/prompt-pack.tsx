import { createFileRoute } from "@tanstack/react-router";
import { LeadMagnetPage } from "@/components/marketing/LeadMagnetPage";
import { findLeadMagnet } from "@/data/marketing";

const magnet = findLeadMagnet("prompt-pack")!;
const title = "Free AI Prompt Pack — AI Business Hub™";
const description =
  "Claim 100+ free business prompts written in the PROMPT+ structure, added straight to your AI Business Hub library.";

export const Route = createFileRoute("/prompt-pack")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.aibusinesshubcom.com/prompt-pack" }],
  }),
  component: () => <LeadMagnetPage magnet={magnet} />,
});