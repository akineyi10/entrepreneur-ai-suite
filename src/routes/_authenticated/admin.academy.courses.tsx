import { createFileRoute, Link } from "@tanstack/react-router";
import { Panel } from "@/components/admin/OpsPrimitives";
import { courses, formatDuration } from "@/data/academy";

export const Route = createFileRoute("/_authenticated/admin/academy/courses")({
  head: () => ({
    meta: [
      { title: "Course Management — Internal Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CourseManagement,
});

function CourseManagement() {
  return (
    <Panel
      title="Course management"
      description="Read-only view of the Academy catalog. Authoring lands in a later wave."
      source="placeholder"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-[0.12em] text-muted-foreground">
              <th scope="col" className="py-2 pr-4 font-medium">Course</th>
              <th scope="col" className="py-2 pr-4 font-medium">Category</th>
              <th scope="col" className="py-2 pr-4 font-medium">Level</th>
              <th scope="col" className="py-2 pr-4 font-medium">Modules</th>
              <th scope="col" className="py-2 pr-4 font-medium">Length</th>
              <th scope="col" className="py-2 font-medium">Added</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {courses.map((course) => (
              <tr key={course.id}>
                <td className="py-2.5 pr-4">
                  <Link
                    to="/academy/courses/$courseId"
                    params={{ courseId: course.id }}
                    className="font-medium text-primary hover:underline"
                  >
                    {course.title}
                  </Link>
                </td>
                <td className="py-2.5 pr-4 text-muted-foreground">{course.category}</td>
                <td className="py-2.5 pr-4 text-muted-foreground">{course.level}</td>
                <td className="py-2.5 pr-4 text-muted-foreground">{course.modules.length}</td>
                <td className="py-2.5 pr-4 text-muted-foreground">{formatDuration(course.minutes)}</td>
                <td className="py-2.5 text-muted-foreground">{course.addedOn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}