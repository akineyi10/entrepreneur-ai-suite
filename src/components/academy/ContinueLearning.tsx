import { Link } from "@tanstack/react-router";
import { PlayCircle } from "lucide-react";
import { formatDuration, type Course, type Lesson } from "@/data/academy";
import { ProgressBar } from "./AcademyPrimitives";

export interface ContinueEntry {
  course: Course;
  percent: number;
  completed: number;
  total: number;
  nextLesson?: Lesson | undefined;
}

export function ContinueLearning({ items }: { items: ContinueEntry[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-background p-6">
        <p className="text-sm text-muted-foreground">
          You haven&apos;t started a course yet. Pick a learning path or browse the catalog to begin.
        </p>
        <Link
          to="/academy/courses"
          className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          Browse courses
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {items.map(({ course, percent, completed, total, nextLesson }) => (
        <li key={course.id}>
          <div className="flex h-full flex-col rounded-2xl border border-border bg-background p-5 shadow-soft">
            <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
              {course.category}
            </p>
            <h3 className="mt-1 font-display text-base font-semibold text-ink">{course.title}</h3>
            {nextLesson ? (
              <p className="mt-2 text-sm text-muted-foreground">
                Up next: <span className="text-ink">{nextLesson.title}</span> ·{" "}
                {formatDuration(nextLesson.minutes)}
              </p>
            ) : null}
            <div className="mt-4">
              <ProgressBar value={percent} label={`${course.title} progress`} />
              <p className="mt-1.5 text-xs text-muted-foreground">
                {completed} of {total} lessons · {percent}%
              </p>
            </div>
            <Link
              to="/academy/learn/$courseId"
              params={{ courseId: course.id }}
              search={nextLesson ? { lesson: nextLesson.id } : {}}
              className="mt-5 inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              <PlayCircle className="size-4" aria-hidden="true" />
              Continue
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}