import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { BookOpen, Check, Clock, Download, FileText, Layers, PlayCircle } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { LevelBadge, ProgressBar } from "@/components/academy/AcademyPrimitives";
import { courseById, formatDuration, pathsForCourse, type Course } from "@/data/academy";
import { useAcademy } from "@/lib/academy/progress";

export const Route = createFileRoute("/_authenticated/academy/courses/$courseId")({
  loader: ({ params }) => {
    const course = courseById.get(params.courseId);
    if (!course) throw notFound();
    return { course };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Course not found — AI Business Academy™" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const title = `${loaderData.course.title} — AI Business Academy™`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.course.summary },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.course.summary },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  notFoundComponent: CourseNotFound,
  component: CourseDetail,
});

function CourseNotFound() {
  return (
    <AppShell title="Course" description="We couldn't find that course.">
      <EmptyState
        title="Course not found"
        description="This course may have been renamed or retired."
        action={
          <Link
            to="/academy/courses"
            className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Browse catalog
          </Link>
        }
      />
    </AppShell>
  );
}

function CourseDetail() {
  const { course } = Route.useLoaderData() as { course: Course };
  const { enroll, progressFor, state } = useAcademy();
  const progress = progressFor(course);
  const enrolled = state.enrolled.includes(course.id);
  const paths = pathsForCourse(course.id);
  const nextLesson = progress.nextLesson;

  return (
    <AppShell title={course.title} description={course.subtitle}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <section className="rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-background to-background p-8 shadow-soft">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {course.category}
              </span>
              <LevelBadge level={course.level} />
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="size-3.5" aria-hidden="true" />
                {formatDuration(course.minutes)}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Layers className="size-3.5" aria-hidden="true" />
                {course.modules.length} modules · {progress.total} lessons
              </span>
            </div>
            <h2 className="mt-4 font-display text-xl font-semibold text-ink">Overview</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {course.summary}
            </p>
          </section>

          <section className="mt-8 rounded-2xl border border-border bg-background p-6 shadow-soft">
            <h2 className="font-display text-base font-semibold text-ink">
              What you&apos;ll be able to do
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {course.objectives.map((objective) => (
                <li key={objective} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                  {objective}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8 rounded-2xl border border-border bg-background p-6 shadow-soft">
            <h2 className="font-display text-base font-semibold text-ink">Course content</h2>
            <ol className="mt-4 space-y-5">
              {course.modules.map((module, index) => (
                <li key={module.id}>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-semibold text-primary">
                      Module {index + 1}
                    </span>
                    <h3 className="font-display text-sm font-semibold text-ink">{module.title}</h3>
                  </div>
                  <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
                    {module.lessons.map((lesson) => (
                      <li
                        key={lesson.id}
                        className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <PlayCircle className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                          <span className="truncate text-ink">{lesson.title}</span>
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {formatDuration(lesson.minutes)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-border bg-background p-6 shadow-soft">
            <ProgressBar value={progress.percent} label={`${course.title} progress`} />
            <p className="mt-2 text-xs text-muted-foreground">
              {progress.completed} of {progress.total} lessons complete
            </p>
            <Button
              asChild
              className="mt-4 w-full rounded-xl"
              onClick={() => enroll(course.id)}
            >
              <Link
                to="/academy/learn/$courseId"
                params={{ courseId: course.id }}
                search={nextLesson ? { lesson: nextLesson.id } : {}}
              >
                {enrolled ? "Continue course" : "Enroll & start"}
              </Link>
            </Button>
            {paths.length > 0 ? (
              <p className="mt-4 text-xs text-muted-foreground">
                Part of{" "}
                {paths.map((p, i) => (
                  <span key={p.slug}>
                    {i > 0 ? ", " : ""}
                    <Link
                      to="/academy/paths/$slug"
                      params={{ slug: p.slug }}
                      className="text-primary hover:underline"
                    >
                      {p.title}
                    </Link>
                  </span>
                ))}
              </p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-border bg-background p-6 shadow-soft">
            <h2 className="font-display text-sm font-semibold text-ink">Instructor</h2>
            <div className="mt-3 flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {course.instructor.initials}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">{course.instructor.name}</p>
                <p className="text-xs text-muted-foreground">{course.instructor.role}</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {course.instructor.bio}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-background p-6 shadow-soft">
            <h2 className="font-display text-sm font-semibold text-ink">Downloads</h2>
            <ul className="mt-3 space-y-2">
              {course.downloads.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 text-sm"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    {item.assetId ? (
                      <Link
                        to="/vault/$assetId"
                        params={{ assetId: item.assetId }}
                        className="truncate font-medium text-primary hover:underline"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <span className="truncate text-ink">{item.label}</span>
                    )}
                  </span>
                  <Download className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </li>
              ))}
            </ul>
            {course.downloads.every((item) => !item.assetId) && (
              <p className="mt-3 text-xs text-muted-foreground">
                Downloads are placeholders while course files are prepared.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-background p-6 shadow-soft">
            <h2 className="font-display text-sm font-semibold text-ink">Related from your vault</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to="/vault"
                  search={{ type: "Framework" }}
                  className="inline-flex items-center gap-2 text-primary hover:underline"
                >
                  <BookOpen className="size-3.5" aria-hidden="true" />
                  Frameworks
                </Link>
              </li>
              <li>
                <Link
                  to="/vault"
                  search={{ type: "Worksheet" }}
                  className="inline-flex items-center gap-2 text-primary hover:underline"
                >
                  <FileText className="size-3.5" aria-hidden="true" />
                  Worksheets
                </Link>
              </li>
              <li>
                <Link
                  to="/vault"
                  search={{ type: "Prompt" }}
                  className="inline-flex items-center gap-2 text-primary hover:underline"
                >
                  <PlayCircle className="size-3.5" aria-hidden="true" />
                  Prompts
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}