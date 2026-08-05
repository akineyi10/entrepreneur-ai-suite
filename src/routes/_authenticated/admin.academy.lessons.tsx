import { createFileRoute } from "@tanstack/react-router";
import { Panel } from "@/components/admin/OpsPrimitives";
import { courses, formatDuration, lessonsOf } from "@/data/academy";

export const Route = createFileRoute("/_authenticated/admin/academy/lessons")({
  head: () => ({
    meta: [
      { title: "Lesson Manager — Internal Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: LessonManager,
});

function LessonManager() {
  const rows = courses.flatMap((course) =>
    lessonsOf(course).map((lesson) => ({ course, lesson })),
  );

  return (
    <Panel
      title="Lesson manager"
      description={`${rows.length} lessons in the catalog. Editing and media uploads arrive with Academy Wave 2.`}
      source="placeholder"
    >
      <div className="max-h-[32rem] overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-background">
            <tr className="border-b border-border text-xs uppercase tracking-[0.12em] text-muted-foreground">
              <th scope="col" className="py-2 pr-4 font-medium">Lesson</th>
              <th scope="col" className="py-2 pr-4 font-medium">Course</th>
              <th scope="col" className="py-2 pr-4 font-medium">Type</th>
              <th scope="col" className="py-2 font-medium">Length</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map(({ course, lesson }) => (
              <tr key={lesson.id}>
                <td className="py-2.5 pr-4 text-ink">{lesson.title}</td>
                <td className="py-2.5 pr-4 text-muted-foreground">{course.title}</td>
                <td className="py-2.5 pr-4 capitalize text-muted-foreground">{lesson.kind}</td>
                <td className="py-2.5 text-muted-foreground">{formatDuration(lesson.minutes)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}