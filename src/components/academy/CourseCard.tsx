import { Link } from "@tanstack/react-router";
import { Clock, Layers, PlayCircle } from "lucide-react";
import { formatDuration, type Course } from "@/data/academy";
import { LevelBadge, ProgressBar } from "./AcademyPrimitives";

export function CourseCard({ course, progress }: { course: Course; progress?: number }) {
  return (
    <li className="h-full">
      <Link
        to="/academy/courses/$courseId"
        params={{ courseId: course.id }}
        className="flex h-full flex-col rounded-2xl border border-border bg-background p-5 shadow-soft transition-colors hover:border-primary/40"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            {course.category}
          </span>
          <LevelBadge level={course.level} />
        </div>
        <h3 className="mt-3 font-display text-base font-semibold text-ink">{course.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {course.subtitle}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden="true" />
            {formatDuration(course.minutes)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="size-3.5" aria-hidden="true" />
            {course.modules.length} modules
          </span>
          <span className="ml-auto inline-flex items-center gap-1.5 font-medium text-primary">
            <PlayCircle className="size-3.5" aria-hidden="true" />
            {progress ? "Continue" : "View"}
          </span>
        </div>
        {typeof progress === "number" && progress > 0 ? (
          <div className="mt-4">
            <ProgressBar value={progress} label={`${course.title} progress`} />
            <p className="mt-1.5 text-xs text-muted-foreground">{progress}% complete</p>
          </div>
        ) : null}
      </Link>
    </li>
  );
}

export function CourseGrid({
  items,
  progressFor,
}: {
  items: Course[];
  progressFor?: (course: Course) => number;
}) {
  return (
    <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {items.map((course) => {
        const value = progressFor?.(course);
        return (
          <CourseCard
            key={course.id}
            course={course}
            {...(typeof value === "number" ? { progress: value } : {})}
          />
        );
      })}
    </ul>
  );
}