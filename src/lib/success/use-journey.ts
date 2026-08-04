import { journeyDays, JOURNEY_ENTITY } from "@/data/success";
import { useProgress } from "@/lib/queries/user-data";

export interface JourneyDayState {
  day: (typeof journeyDays)[number];
  progress: number;
  complete: boolean;
  unlocked: boolean;
}

/** 7-Day Success Journey state, backed by `user_progress` rows. */
export function useJourney() {
  const { records, isLoading, save } = useProgress();

  const progressOf = (id: string) =>
    records.find((r) => r.entity_type === JOURNEY_ENTITY && r.entity_id === id)?.progress ?? 0;

  const days: JourneyDayState[] = journeyDays.map((day, i) => {
    const progress = progressOf(day.id);
    const prev = i === 0 ? 100 : progressOf(journeyDays[i - 1]!.id);
    return { day, progress, complete: progress >= 100, unlocked: i === 0 || prev >= 100 };
  });

  const completed = days.filter((d) => d.complete).length;
  const currentDay = days.find((d) => !d.complete && d.unlocked) ?? days[days.length - 1]!;

  const complete = (id: string) =>
    save.mutateAsync({
      entity_type: JOURNEY_ENTITY,
      entity_id: id,
      progress: 100,
      status: "complete",
    });

  const reopen = (id: string) =>
    save.mutateAsync({
      entity_type: JOURNEY_ENTITY,
      entity_id: id,
      progress: 0,
      status: "in_progress",
    });

  return {
    days,
    completed,
    total: journeyDays.length,
    percent: Math.round((completed / journeyDays.length) * 100),
    currentDay,
    isLoading,
    isSaving: save.isPending,
    complete,
    reopen,
  };
}