import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Download,
  FileText,
  PlayCircle,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ProgressBar } from "@/components/academy/AcademyPrimitives";
import { courseById, formatDuration, lessonsOf, type Course } from "@/data/academy";
import { useAcademy } from "@/lib/academy/progress";
import { cn } from "@/lib/utils";

interface PlayerSearch {
  lesson?: string;
}

export const Route = createFileRoute("/_authenticated/academy/learn/$courseId")({
  validateSearch: (search: Record<string, unknown>): PlayerSearch =>
    typeof search["lesson"] === "string" ? { lesson: search["lesson"] } : {},
  loader: ({ params }) => {
    const course = courseById.get(params.courseId);
    if (!course) throw notFound();
    return { course };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Course player — AI Business Academy™" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const title = `Learn: ${loaderData.course.title} — AI Business Academy™`;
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
  notFoundComponent: () => (
    <AppShell title="Course player" description="We couldn't find that course.">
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
  ),
  component: CoursePlayer,
});

function CoursePlayer() {
  const { course } = Route.useLoaderData() as { course: Course };
  const search = Route.useSearch() as PlayerSearch;
  const navigate = useNavigate();
  const { state, progressFor, setLessonComplete, toggleBookmark, setNote, openLesson } =
    useAcademy();

  const all = lessonsOf(course);
  const progress = progressFor(course);
  const active = all.find((l) => l.id === search.lesson) ?? progress.nextLesson ?? all[0];
  if (!active) return null;

  const completedIds = state.completed[course.id] ?? [];
  const isComplete = completedIds.includes(active.id);
  const bookmarked = state.bookmarks.includes(active.id);
  const index = all.findIndex((l) => l.id === active.id);
  const next = all[index + 1];

  const goTo = (lessonId: string) => {
    openLesson(course.id, lessonId);
    void navigate({
      to: "/academy/learn/$courseId",
      params: { courseId: course.id },
      search: { lesson: lessonId },
    });
  };

  return (
    <AppShell title={course.title} description={`Lesson ${index + 1} of ${all.length}`}>
      <div className="mb-6">
        <ProgressBar value={progress.percent} label={`${course.title} progress`} />
        <p className="mt-2 text-xs text-muted-foreground">
          {progress.completed} of {progress.total} lessons complete · {progress.percent}%
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-border bg-background p-4 shadow-soft lg:sticky lg:top-24 lg:h-fit">
          <p className="px-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Course content
          </p>
          <nav aria-label="Lessons" className="mt-3 space-y-4">
            {course.modules.map((module, mi) => (
              <div key={module.id}>
                <p className="px-2 text-xs font-medium text-ink">
                  {mi + 1}. {module.title}
                </p>
                <ul className="mt-1.5 space-y-0.5">
                  {module.lessons.map((lesson) => {
                    const done = completedIds.includes(lesson.id);
                    const current = lesson.id === active.id;
                    return (
                      <li key={lesson.id}>
                        <button
                          type="button"
                          onClick={() => goTo(lesson.id)}
                          aria-current={current ? "true" : undefined}
                          className={cn(
                            "flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left text-xs transition-colors",
                            current
                              ? "bg-primary/10 text-primary"
                              : "text-muted-foreground hover:bg-muted hover:text-ink",
                          )}
                        >
                          {done ? (
                            <Check className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                          ) : (
                            <PlayCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span className="min-w-0 flex-1">{lesson.title}</span>
                          <span className="shrink-0">{lesson.minutes}m</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 space-y-6">
          <article className="rounded-2xl border border-border bg-background p-6 shadow-soft sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium capitalize text-primary">
                {active.kind} · {formatDuration(active.minutes)}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl"
                aria-pressed={bookmarked}
                onClick={() => toggleBookmark(active.id)}
              >
                <Bookmark
                  className={cn("size-4", bookmarked && "fill-current text-primary")}
                  aria-hidden="true"
                />
                {bookmarked ? "Bookmarked" : "Bookmark"}
              </Button>
            </div>

            <h2 className="mt-4 font-display text-2xl font-semibold text-ink">{active.title}</h2>

            {active.videoUrl ? (
              <video
                src={active.videoUrl}
                controls
                preload="metadata"
                className="mt-5 aspect-video w-full rounded-2xl bg-black"
                aria-label={active.title}
              />
            ) : (
              <div
                className="mt-5 flex aspect-video items-center justify-center rounded-2xl border border-dashed border-border bg-muted/50"
                role="img"
                aria-label="Video lesson in production — your full written lesson is below"
              >
                <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                  <PlayCircle className="size-5" aria-hidden="true" />
                  Video lesson in production — your full written lesson is below
                </span>
              </div>
            )}

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground">
              {active.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6">
              <Button
                variant={isComplete ? "outline" : "default"}
                className="rounded-xl"
                onClick={() => setLessonComplete(course.id, active.id, !isComplete)}
              >
                <Check className="size-4" aria-hidden="true" />
                {isComplete ? "Completed" : "Mark complete"}
              </Button>
              {next ? (
                <Button
                  className="rounded-xl"
                  onClick={() => {
                    setLessonComplete(course.id, active.id, true);
                    goTo(next.id);
                  }}
                >
                  Continue
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              ) : (
                <Button asChild className="rounded-xl">
                  <Link to="/academy/dashboard">Finish course</Link>
                </Button>
              )}
            </div>
          </article>

          <div className="grid gap-6 md:grid-cols-2">
            <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
              <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
                <Download className="size-4 text-primary" aria-hidden="true" />
                Downloads
              </h3>
              <ul className="mt-3 space-y-2">
                {course.downloads.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm text-ink"
                  >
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
                      <span className="truncate">{item.label}</span>
                    )}
                  </li>
                ))}
              </ul>
              <Link
                to="/vault"
                search={{ type: "Worksheet" }}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
              >
                <BookOpen className="size-3.5" aria-hidden="true" />
                Open the asset vault
              </Link>
            </section>

            <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
              <h3 className="font-display text-sm font-semibold text-ink">Lesson notes</h3>
              <Textarea
                value={state.notes[active.id] ?? ""}
                onChange={(e) => setNote(active.id, e.target.value)}
                placeholder="Capture what you'd apply from this lesson…"
                aria-label="Lesson notes"
                className="mt-3 min-h-32 rounded-xl"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Autosaved in this browser for the demo.
              </p>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}