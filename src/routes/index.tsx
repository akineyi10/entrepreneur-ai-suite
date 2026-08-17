import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { Hero } from "@/components/home/Hero";
import { ChooseYourGoal } from "@/components/home/ChooseYourGoal";
import { Outcomes } from "@/components/home/Outcomes";
import { FeaturedSystems } from "@/components/home/FeaturedSystems";
import { FeaturedProduct } from "@/components/home/FeaturedProduct";
import { HowItWorks } from "@/components/home/HowItWorks";
import { WhyHub } from "@/components/home/WhyHub";
import { Newsletter } from "@/components/home/Newsletter";
import { VideoSection } from "@/components/home/VideoSection";

const title = "AI Business Hub™ — Work Smarter, Build Faster, Grow";
const description =
  "Practical AI systems, frameworks, prompts, worksheets, and templates to help entrepreneurs plan, launch, grow, and scale a business.";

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
      <Outcomes />
      <FeaturedSystems />
      <FeaturedProduct />
      <HowItWorks />
      <WhyHub />
      <Newsletter />
    </PageShell>
  );
}
