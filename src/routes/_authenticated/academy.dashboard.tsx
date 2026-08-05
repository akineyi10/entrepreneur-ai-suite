import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, BookOpen, GraduationCap, Target, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { AcademySection, ProgressBar } from "@/components/academy/AcademyPrimitives";
import { ContinueLearning } from "@/components/academy/ContinueLearning";
import { CourseGrid } from "@/components/academy/CourseCard";
import { Button } from "@/components/ui/button";
import { learningPaths } from "@/data/academy";
import { useAuth } from "@/hooks/use-auth";
import { pathProgress, useAcademy } from "@/lib/academy/progress";

const title = "Student Dashboard — AI Business Academy™";
const description =
  "Track your Academy courses, learning paths, weekly goal and progress inside AI Business Hub™.";

export const Route = createFileRoute("/_authenticated/academy/dashboard")({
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
  component: StudentDashboard,
});

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Award;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <li className="rounded-2xl border border-border bg-background p-5 shadow-soft">
      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-4.5" aria-hidden="true" />
      </span>
      <p className="mt-4 text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold text-ink">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </li>
  );
}

function StudentDashboard() {
  const { displayName } = useAuth();
  const {
    state,
    inProgress,
    enrolledCourses,
    completedCount,
    lessonsCompleted,
    recommended,
    progressFor,
    setWeeklyGoal,
  } = useAcademy();

  const goal = state.weeklyGoal || 5;
  const goalPercent = Math.min(Math.round((lessonsCompleted / goal) * 100), 100);

  return (
    <AppShell
      title="Student dashboard"
      description={`Your Academy progress, ${displayName}.`}
      actions={
        <Link
          to="/academy"
          className="hidden min-h-11 items-center rounded-xl border border-border px-4 text-sm font-medium text-ink transition-colors hover:bg-muted sm:inline-flex"
        >
          Academy home
        </Link>
      }
    >
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={BookOpen}
          label="Courses enrolled"
          value={String(enrolledCourses.length)}
          hint="Across all learning paths"
        />
        <StatCard
          icon={TrendingUp}
          label="Lessons completed"
          value={String(lessonsCompleted)}
          hint="All time"
        />
        <StatCard
          icon={GraduationCap}
          label="Courses finished"
          value={String(completedCount)}
          hint="100% complete"
        />
        <StatCard
          icon={Award}
          label="Certificates"
          value="—"
          hint="Coming in a later Academy wave"
        />
      </ul>

      <AcademySection title="Continue learning">
        <ContinueLearning items={inProgress.slice(0, 2)} />
      </AcademySection>

      <AcademySection title="Weekly goal" description="Set a target and keep the streak honest.">
        <div className="rounded-2xl border border-border bg-background p-6 shadow-soft">
          <div className="flex flex-wrap items-center gap-3">
            <Target className="size-4 text-primary" aria-hidden="true" />
            <p className="text-sm text-ink">
              {lessonsCompleted} of {goal} lessons
            </p>
            <div className="ml-auto flex gap-2">
              {[3, 5, 10].map((value) => (
                <Button
                  key={value}
                  variant={goal === value ? "default" : "outline"}
                  size="sm"
                  className="rounded-xl"
                  onClick={() => setWeeklyGoal(value)}
                >
                  {value}/week
                </Button>
              ))}
            </div>
          </div>
          <ProgressBar className="mt-4" value={goalPercent} label="Weekly goal progress" />
        </div>
      </AcademySection>

      <AcademySection
        title="My courses"
        description="Everything you've enrolled in."
        action={
          <Link to="/academy/courses" className="text-sm font-medium text-primary hover:underline">
            Browse catalog
          </Link>
        }
      >
        {enrolledCourses.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            No enrolments yet. Open any course and hit “Enroll &amp; start”.
          </p>
        ) : (
          <CourseGrid items={enrolledCourses} progressFor={(c) => progressFor(c).percent} />
        )}
      </AcademySection>

      <AcademySection title="Your learning paths">
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {learningPaths.map((path) => {
            const percent = pathProgress(state, path.courseIds, path.demoProgress);
            return (
              <li key={path.slug}>
                <Link
                  to="/academy/paths/$slug"
                  params={{ slug: path.slug }}
                  className="block rounded-2xl border border-border bg-background p-5 shadow-soft transition-colors hover:border-primary/40"
                >
                  <p className="font-display text-sm font-semibold text-ink">{path.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{path.tagline}</p>
                  <ProgressBar
                    className="mt-4"
                    value={percent}
                    label={`${path.title} progress`}
                  />
                  <p className="mt-1.5 text-xs text-muted-foreground">{percent}% complete</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </AcademySection>

      <AcademySection title="Recommended next" description="A sensible next step from the catalog.">
        <CourseGrid items={recommended.slice(0, 3)} />
      </AcademySection>
    </AppShell>
  );
}