import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { DemoNotice } from "@/components/academy/AcademyPrimitives";
import { PathCard } from "@/components/academy/PathCard";
import { learningPaths } from "@/data/academy";
import { pathProgress, useAcademy } from "@/lib/academy/progress";

const title = "Learning Paths — AI Business Academy™";
const description =
  "Six guided AI learning paths for entrepreneurs, creators, freelancers, consultants, small businesses and AI professionals.";

export const Route = createFileRoute("/_authenticated/academy/paths/")({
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
  component: PathsIndex,
});

function PathsIndex() {
  const { state } = useAcademy();
  return (
    <AppShell
      title="Learning paths"
      description="Guided course sequences built around your role."
    >
      <DemoNotice>Progress shown is demo data until course tracking goes live</DemoNotice>
      <ul className="mt-6 grid gap-6 lg:grid-cols-2">
        {learningPaths.map((path) => (
          <PathCard
            key={path.slug}
            path={path}
            progress={pathProgress(state, path.courseIds, path.demoProgress)}
          />
        ))}
      </ul>
    </AppShell>
  );
}