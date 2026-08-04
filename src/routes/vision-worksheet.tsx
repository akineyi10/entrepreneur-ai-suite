import { createFileRoute } from "@tanstack/react-router";
import { LeadMagnetPage } from "@/components/marketing/LeadMagnetPage";
import { findLeadMagnet } from "@/data/marketing";

const magnet = findLeadMagnet("vision-worksheet")!;
const title = "Free Business Vision Worksheet™ — AI Business Hub™";
const description =
  "Turn a vague idea into a one-page business vision with the free Business Vision Worksheet™, delivered to your library instantly.";

export const Route = createFileRoute("/vision-worksheet")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.aibusinesshubcom.com/vision-worksheet" }],
  }),
  component: () => <LeadMagnetPage magnet={magnet} />,
});