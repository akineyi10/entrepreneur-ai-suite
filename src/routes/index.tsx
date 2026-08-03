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

const title = "AI Business Hub™ — Build a Smarter Business with AI";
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
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <PageShell>
      <Hero />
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
