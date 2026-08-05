import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { coursesForPath, type LearningPath } from "@/data/academy";
import { LevelBadge, ProgressBar } from "./AcademyPrimitives";

export function PathCard({ path, progress }: { path: LearningPath; progress: number }) {
  const list = coursesForPath(path.slug);
  return (
    <li className="h-full">
      <div className="flex h-full flex-col rounded-2xl border border-border bg-background p-6 shadow-soft">
        <div className={`-m-6 mb-5 rounded-t-2xl bg-gradient-to-br ${path.accent} px-6 py-5`}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Learning path
            </p>
            <LevelBadge level={path.level} />
          </div>
          <h3 className="mt-2 font-display text-lg font-semibold text-ink">{path.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{path.tagline}</p>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">{path.description}</p>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden="true" />
            {path.estimatedTime}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-3.5" aria-hidden="true" />
            {list.length} courses
          </span>
        </div>

        <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
          {list.map((course) => (
            <li key={course.id} className="flex items-start gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              <span className="text-ink">{course.title}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5">
          <ProgressBar value={progress} label={`${path.title} progress`} />
          <p className="mt-1.5 text-xs text-muted-foreground">{progress}% complete · demo progress</p>
        </div>

        <Link
          to="/academy/paths/$slug"
          params={{ slug: path.slug }}
          className="mt-5 inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          Start learning
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </li>
  );
}