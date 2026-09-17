import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { Hero } from "@/components/home/Hero";
import { ChooseYourGoal } from "@/components/home/ChooseYourGoal";
import { VideoSection } from "@/components/home/VideoSection";
import { HowThePlatformWorks, IntelligenceAndLearning, MembershipPreview, RealWorkflow, ResourceEcosystem, TrustAndFinalCta } from "@/components/home/PlatformStory";

const title = "AI Business Hub™ — AI Business Operating System";
const description =
  "A guided AI business operating system for entrepreneurs to plan, launch, grow and automate with practical systems and professional resources.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.aibusinesshubcom.com/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.aibusinesshubcom.com/" }],
  }),
  component: Index,
});

function Index() {
  return (
    <PageShell>
      <Hero />
      <VideoSection />
      <ChooseYourGoal />
      <HowThePlatformWorks />
      <ResourceEcosystem />
      <RealWorkflow />
      <IntelligenceAndLearning />
      <MembershipPreview />
      <TrustAndFinalCta />
    </PageShell>
  );
}
