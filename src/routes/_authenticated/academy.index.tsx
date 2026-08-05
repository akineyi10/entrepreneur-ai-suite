import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, GraduationCap, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { AcademySection, DemoNotice } from "@/components/academy/AcademyPrimitives";
import { CourseGrid } from "@/components/academy/CourseCard";
import { PathCard } from "@/components/academy/PathCard";
import { ContinueLearning } from "@/components/academy/ContinueLearning";
import { featuredCourses, learningPaths, recentlyAddedCourses } from "@/data/academy";
import { pathProgress, useAcademy } from "@/lib/academy/progress";

const title = "AI Business Academy™ — AI Business Hub™";
const description =
  "Structured AI courses and learning paths for entrepreneurs, creators, freelancers, consultants and small business teams.";

export const Route = createFileRoute("/_authenticated/academy/")({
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
  component: AcademyHome,
});

function AcademyHome() {
  const { state, inProgress, recommended, progressFor } = useAcademy();

  return (
    <AppShell
      title="AI Business Academy™"
      description="Learn the systems, then install them in your business."
      actions={
        <Link
          to="/academy/dashboard"
          className="hidden min-h-11 items-center rounded-xl border border-border px-4 text-sm font-medium text-ink transition-colors hover:bg-muted sm:inline-flex"
        >
          Student dashboard
        </Link>
      }
    >
      <section className="overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/12 via-background to-background p-8 shadow-soft sm:p-12">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          <GraduationCap className="size-3.5" aria-hidden="true" />
          Academy
        </span>
        <h2 className="mt-4 max-w-2xl font-display text-3xl font-semibold text-ink sm:text-4xl">
          Work smarter. Build faster. Learn AI in the order it actually pays off.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Six role-based learning paths, {featuredCourses.length + recentlyAddedCourses.length}+
          courses and every lesson paired with a framework, worksheet or prompt from your vault.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            to="/academy/courses"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Browse the catalog
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            to="/academy/paths"
            className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-5 text-sm font-medium text-ink transition-colors hover:bg-muted"
          >
            See learning paths
          </Link>
          <DemoNotice>Demo progress is stored in this browser</DemoNotice>
        </div>
      </section>

      <AcademySection
        title="Continue learning"
        description="Pick up exactly where you left off."
      >
        <ContinueLearning items={inProgress.slice(0, 2)} />
      </AcademySection>

      <AcademySection
        title="Featured learning paths"
        description="Guided sequences built around who you are and what you're building."
        action={
          <Link to="/academy/paths" className="text-sm font-medium text-primary hover:underline">
            All six paths
          </Link>
        }
      >
        <ul className="grid gap-5 lg:grid-cols-3">
          {learningPaths.slice(0, 3).map((path) => (
            <PathCard
              key={path.slug}
              path={path}
              progress={pathProgress(state, path.courseIds, path.demoProgress)}
            />
          ))}
        </ul>
      </AcademySection>

      <AcademySection title="Featured courses" description="Start here if you're new.">
        <CourseGrid items={featuredCourses} progressFor={(c) => progressFor(c).percent} />
      </AcademySection>

      <AcademySection title="Recently added" description="The newest additions to the Academy.">
        <CourseGrid items={recentlyAddedCourses} progressFor={(c) => progressFor(c).percent} />
      </AcademySection>

      <AcademySection
        title="Recommended for you"
        description="Chosen from what you haven't started yet."
        action={
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
            Demo recommendation engine
          </span>
        }
      >
        <CourseGrid items={recommended} />
      </AcademySection>
    </AppShell>
  );
}