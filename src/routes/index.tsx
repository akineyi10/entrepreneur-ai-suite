import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/home/Navbar";
import { Hero } from "@/components/home/Hero";
import { Outcomes } from "@/components/home/Outcomes";
import { FeaturedSystems } from "@/components/home/FeaturedSystems";
import { FeaturedProduct } from "@/components/home/FeaturedProduct";
import { HowItWorks } from "@/components/home/HowItWorks";
import { WhyHub } from "@/components/home/WhyHub";
import { Newsletter } from "@/components/home/Newsletter";
import { Footer } from "@/components/home/Footer";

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
    <div className="min-h-screen bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <Outcomes />
        <FeaturedSystems />
        <FeaturedProduct />
        <HowItWorks />
        <WhyHub />
        <Newsletter />
      </main>
      <Footer />
    </div>
  );
}
