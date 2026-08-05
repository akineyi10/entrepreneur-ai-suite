import { createFileRoute } from "@tanstack/react-router";
import { Panel } from "@/components/admin/OpsPrimitives";
import { courses } from "@/data/academy";

export const Route = createFileRoute("/_authenticated/admin/academy/modules")({
  head: () => ({
    meta: [
      { title: "Module Builder — Internal Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ModuleBuilder,
});

function ModuleBuilder() {
  return (
    <Panel
      title="Module builder"
      description="Structure preview for each course. Drag-and-drop authoring arrives with Academy Wave 2."
      source="placeholder"
    >
      <ul className="space-y-6">
        {courses.slice(0, 8).map((course) => (
          <li key={course.id}>
            <p className="font-display text-sm font-semibold text-ink">{course.title}</p>
            <ol className="mt-2 space-y-1.5">
              {course.modules.map((module, index) => (
                <li
                  key={module.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-border px-3 py-2 text-sm"
                >
                  <span className="min-w-0 truncate text-ink">
                    <span className="mr-2 text-xs font-semibold text-primary">
                      {index + 1}
                    </span>
                    {module.title}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {module.lessons.length} lessons
                  </span>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ul>
    </Panel>
  );
}