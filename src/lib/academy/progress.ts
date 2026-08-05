import { useCallback, useMemo } from "react";
import { useLocalStore } from "@/lib/local-store";
import { courseById, courses, lessonsOf, type Course } from "@/data/academy";

export interface AcademyState {
  /** courseId -> completed lesson ids */
  completed: Record<string, string[]>;
  /** courseId -> last opened lesson id */
  lastLesson: Record<string, string>;
  /** courseId -> last opened timestamp (ISO) */
  lastOpened: Record<string, string>;
  /** bookmarked lesson ids */
  bookmarks: string[];
  /** lessonId -> note body */
  notes: Record<string, string>;
  /** enrolled course ids */
  enrolled: string[];
  /** lessons per week target */
  weeklyGoal: number;
}

const EMPTY: AcademyState = {
  completed: {},
  lastLesson: {},
  lastOpened: {},
  bookmarks: [],
  notes: {},
  enrolled: [],
  weeklyGoal: 5,
};

const KEY = "aibh:academy";

export function courseProgress(state: AcademyState, course: Course) {
  const all = lessonsOf(course);
  const done = (state.completed[course.id] ?? []).filter((id) =>
    all.some((l) => l.id === id),
  );
  const percent = all.length ? Math.round((done.length / all.length) * 100) : 0;
  const nextLesson = all.find((l) => !done.includes(l.id)) ?? all[0];
  return { total: all.length, completed: done.length, percent, nextLesson };
}

export function useAcademy() {
  const [state, setState] = useLocalStore<AcademyState>(KEY, EMPTY);

  const patch = useCallback(
    (fn: (prev: AcademyState) => AcademyState) => setState((prev) => fn({ ...EMPTY, ...prev })),
    [setState],
  );

  const enroll = useCallback(
    (courseId: string) =>
      patch((prev) =>
        prev.enrolled.includes(courseId)
          ? prev
          : { ...prev, enrolled: [...prev.enrolled, courseId] },
      ),
    [patch],
  );

  const openLesson = useCallback(
    (courseId: string, lessonId: string) =>
      patch((prev) => ({
        ...prev,
        enrolled: prev.enrolled.includes(courseId) ? prev.enrolled : [...prev.enrolled, courseId],
        lastLesson: { ...prev.lastLesson, [courseId]: lessonId },
        lastOpened: { ...prev.lastOpened, [courseId]: new Date().toISOString() },
      })),
    [patch],
  );

  const setLessonComplete = useCallback(
    (courseId: string, lessonId: string, complete: boolean) =>
      patch((prev) => {
        const current = prev.completed[courseId] ?? [];
        const next = complete
          ? current.includes(lessonId)
            ? current
            : [...current, lessonId]
          : current.filter((id) => id !== lessonId);
        return { ...prev, completed: { ...prev.completed, [courseId]: next } };
      }),
    [patch],
  );

  const toggleBookmark = useCallback(
    (lessonId: string) =>
      patch((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.includes(lessonId)
          ? prev.bookmarks.filter((id) => id !== lessonId)
          : [...prev.bookmarks, lessonId],
      })),
    [patch],
  );

  const setNote = useCallback(
    (lessonId: string, value: string) =>
      patch((prev) => ({ ...prev, notes: { ...prev.notes, [lessonId]: value } })),
    [patch],
  );

  const setWeeklyGoal = useCallback(
    (value: number) => patch((prev) => ({ ...prev, weeklyGoal: value })),
    [patch],
  );

  const enrolledCourses = useMemo(
    () => state.enrolled.map((id) => courseById.get(id)).filter(Boolean) as Course[],
    [state.enrolled],
  );

  const inProgress = useMemo(
    () =>
      enrolledCourses
        .map((course) => ({ course, ...courseProgress(state, course) }))
        .filter((entry) => entry.percent < 100)
        .sort((a, b) =>
          (state.lastOpened[b.course.id] ?? "").localeCompare(state.lastOpened[a.course.id] ?? ""),
        ),
    [enrolledCourses, state],
  );

  const completedCount = useMemo(
    () =>
      enrolledCourses.filter((course) => courseProgress(state, course).percent === 100).length,
    [enrolledCourses, state],
  );

  const lessonsCompleted = useMemo(
    () => Object.values(state.completed).reduce((sum, list) => sum + list.length, 0),
    [state.completed],
  );

  const recommended = useMemo(() => {
    const taken = new Set(state.enrolled);
    return courses.filter((c) => !taken.has(c.id)).slice(0, 3);
  }, [state.enrolled]);

  return {
    state,
    enroll,
    openLesson,
    setLessonComplete,
    toggleBookmark,
    setNote,
    setWeeklyGoal,
    enrolledCourses,
    inProgress,
    completedCount,
    lessonsCompleted,
    recommended,
    progressFor: (course: Course) => courseProgress(state, course),
  };
}

export function pathProgress(state: AcademyState, courseIds: string[], fallback: number) {
  const list = courseIds.map((id) => courseById.get(id)).filter(Boolean) as Course[];
  const touched = list.filter((c) => (state.completed[c.id] ?? []).length > 0);
  if (touched.length === 0) return fallback;
  const total = list.reduce((sum, c) => sum + courseProgress(state, c).percent, 0);
  return Math.round(total / Math.max(list.length, 1));
}