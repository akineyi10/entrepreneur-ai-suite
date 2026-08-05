import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/state/DataStates";
import { CourseGrid } from "@/components/academy/CourseCard";
import {
  COURSE_CATEGORIES,
  SKILL_LEVELS,
  courses,
  type CourseCategory,
  type SkillLevel,
} from "@/data/academy";
import { useAcademy } from "@/lib/academy/progress";
import { cn } from "@/lib/utils";

const title = "Course Catalog — AI Business Academy™";
const description =
  "Search and filter the full AI Business Academy™ catalog across AI fundamentals, marketing, sales, automation, prompt engineering and more.";

export const Route = createFileRoute("/_authenticated/academy/courses/")({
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
  component: CourseCatalog,
});

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-9 rounded-full border px-3 text-xs font-medium transition-colors",
        active
          ? "border-primary bg-primary/10 text-primary"
          : "border-border bg-background text-muted-foreground hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

function CourseCatalog() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CourseCategory | "All">("All");
  const [level, setLevel] = useState<SkillLevel | "All">("All");
  const { progressFor } = useAcademy();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((course) => {
      if (category !== "All" && course.category !== category) return false;
      if (level !== "All" && course.level !== level) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.subtitle.toLowerCase().includes(q) ||
        course.summary.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q)
      );
    });
  }, [query, category, level]);

  return (
    <AppShell
      title="Course catalog"
      description={`${courses.length} courses across nine categories.`}
    >
      <div className="rounded-2xl border border-border bg-background p-5 shadow-soft">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses, topics or categories"
            aria-label="Search courses"
            className="h-11 rounded-xl pl-9"
          />
        </div>

        <div className="mt-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Category
          </p>
          <div className="flex flex-wrap gap-2">
            <Chip active={category === "All"} onClick={() => setCategory("All")}>
              All
            </Chip>
            {COURSE_CATEGORIES.map((c) => (
              <Chip key={c} active={category === c} onClick={() => setCategory(c)}>
                {c}
              </Chip>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Skill level
          </p>
          <div className="flex flex-wrap gap-2">
            <Chip active={level === "All"} onClick={() => setLevel("All")}>
              All
            </Chip>
            {SKILL_LEVELS.map((l) => (
              <Chip key={l} active={level === l} onClick={() => setLevel(l)}>
                {l}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        {results.length} {results.length === 1 ? "course" : "courses"}
      </p>

      <div className="mt-4">
        {results.length === 0 ? (
          <EmptyState
            title="No courses match"
            description="Try a different search term, or clear the category and level filters."
          />
        ) : (
          <CourseGrid items={results} progressFor={(c) => progressFor(c).percent} />
        )}
      </div>
    </AppShell>
  );
}