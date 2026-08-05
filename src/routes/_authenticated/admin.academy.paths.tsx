import { createFileRoute, Link } from "@tanstack/react-router";
import { Panel } from "@/components/admin/OpsPrimitives";
import { coursesForPath, learningPaths } from "@/data/academy";

export const Route = createFileRoute("/_authenticated/admin/academy/paths")({
  head: () => ({
    meta: [
      { title: "Learning Path Manager — Internal Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PathManager,
});

function PathManager() {
  return (
    <Panel
      title="Learning path manager"
      description="The six live paths and their course sequences. Reordering and publishing controls arrive with Academy Wave 2."
      source="placeholder"
    >
      <ul className="space-y-5">
        {learningPaths.map((path) => (
          <li key={path.slug} className="rounded-xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                to="/academy/paths/$slug"
                params={{ slug: path.slug }}
                className="font-display text-sm font-semibold text-primary hover:underline"
              >
                {path.title}
              </Link>
              <span className="text-xs text-muted-foreground">
                {path.level} · {path.estimatedTime}
              </span>
            </div>
            <ol className="mt-3 space-y-1 text-sm text-muted-foreground">
              {coursesForPath(path.slug).map((course, index) => (
                <li key={course.id}>
                  <span className="mr-2 text-xs font-semibold text-primary">{index + 1}</span>
                  {course.title}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ul>
    </Panel>
  );
}