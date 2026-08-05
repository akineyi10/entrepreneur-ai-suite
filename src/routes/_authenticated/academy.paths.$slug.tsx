import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, Clock, Target } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState } from "@/components/state/DataStates";
import { LevelBadge, ProgressBar } from "@/components/academy/AcademyPrimitives";
import { CourseGrid } from "@/components/academy/CourseCard";
import { coursesForPath, pathBySlug, type LearningPath } from "@/data/academy";
import { pathProgress, useAcademy } from "@/lib/academy/progress";

export const Route = createFileRoute("/_authenticated/academy/paths/$slug")({
  loader: ({ params }) => {
    const path = pathBySlug.get(params.slug);
    if (!path) throw notFound();
    return { path };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Path not found — AI Business Academy™" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.path.title} — AI Business Academy™`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.path.description },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.path.description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  notFoundComponent: PathNotFound,
  component: PathDetail,
});

function PathNotFound() {
  return (
    <AppShell title="Learning path" description="We couldn't find that path.">
      <EmptyState
        title="Path not found"
        description="This learning path may have been renamed or retired."
        action={
          <Link
            to="/academy/paths"
            className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            All paths
          </Link>
        }
      />
    </AppShell>
  );
}

function PathDetail() {
  const { path } = Route.useLoaderData() as { path: LearningPath };
  const { state, progressFor } = useAcademy();
  const list = coursesForPath(path.slug);
  const progress = pathProgress(state, path.courseIds, path.demoProgress);
  const firstCourse = list[0];

  return (
    <AppShell title={path.title} description={path.tagline}>
      <section
        className={`overflow-hidden rounded-3xl border border-border bg-gradient-to-br ${path.accent} p-8 shadow-soft`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <LevelBadge level={path.level} />
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5" aria-hidden="true" />
            {path.estimatedTime}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Target className="size-3.5" aria-hidden="true" />
            {path.outcome}
          </span>
        </div>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">
          {path.description}
        </p>
        <div className="mt-6 max-w-md">
          <ProgressBar value={progress} label={`${path.title} progress`} />
          <p className="mt-1.5 text-xs text-muted-foreground">
            {progress}% complete · {list.length} courses
          </p>
        </div>
        {firstCourse ? (
          <Link
            to="/academy/courses/$courseId"
            params={{ courseId: firstCourse.id }}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Start learning
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        ) : null}
      </section>

      <h2 className="mt-10 font-display text-lg font-semibold text-ink">Courses in this path</h2>
      <div className="mt-5">
        <CourseGrid items={list} progressFor={(c) => progressFor(c).percent} />
      </div>
    </AppShell>
  );
}