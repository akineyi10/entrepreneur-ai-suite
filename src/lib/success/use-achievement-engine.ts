import { useEffect, useRef } from "react";
import { achievements } from "@/data/success";
import { useAuth } from "@/hooks/use-auth";
import { useEntitlements } from "@/lib/queries/commerce";
import { useProgress } from "@/lib/queries/user-data";
import { useAchievements } from "@/lib/queries/success";

export interface AchievementState {
  id: string;
  title: string;
  description: string;
  hint: string;
  unlocked: boolean;
  progress: number;
  earnedAt: string | null;
}

/**
 * Evaluates every badge from live member data and persists newly earned ones.
 * Conditions are deterministic, so re-evaluation is idempotent.
 */
export function useAchievementEngine() {
  const { profile } = useAuth();
  const { records } = useProgress();
  const { entitlements } = useEntitlements();
  const { earned, records: earnedRecords, award, isLoading } = useAchievements();
  const syncing = useRef<Set<string>>(new Set());

  const assetProgress = records.filter((r) => r.entity_type === "asset");
  const completedAssets = assetProgress.filter((r) => r.progress >= 100).length;
  const systemsStarted = records.filter((r) => r.entity_type === "system").length;
  const journeyComplete = records.filter(
    (r) => r.entity_type === "journey" && r.progress >= 100,
  ).length;
  const activeDays = new Set(records.map((r) => r.updated_at.slice(0, 10))).size;
  const premiumOwned = entitlements.filter((e) => e.source !== "free").length;

  const pct = (value: number, target: number) =>
    Math.max(0, Math.min(100, Math.round((value / target) * 100)));

  const conditions: Record<string, { met: boolean; progress: number }> = {
    "welcome-aboard": {
      met: Boolean(profile?.onboarding_completed_at),
      progress: profile?.onboarding_completed_at ? 100 : 0,
    },
    "first-asset": { met: completedAssets >= 1, progress: pct(completedAssets, 1) },
    "first-system": { met: systemsStarted >= 1, progress: pct(systemsStarted, 1) },
    "first-product": { met: journeyComplete >= 7, progress: pct(journeyComplete, 7) },
    "weekly-streak": { met: activeDays >= 5, progress: pct(activeDays, 5) },
    "business-builder": { met: completedAssets >= 10, progress: pct(completedAssets, 10) },
    "early-supporter": { met: premiumOwned >= 1, progress: pct(premiumOwned, 1) },
  };

  const states: AchievementState[] = achievements.map((a) => {
    const condition = conditions[a.id] ?? { met: false, progress: 0 };
    const unlocked = earned.has(a.id) || condition.met;
    return {
      ...a,
      unlocked,
      progress: unlocked ? 100 : condition.progress,
      earnedAt: earnedRecords.find((r) => r.achievement_id === a.id)?.earned_at ?? null,
    };
  });

  useEffect(() => {
    if (isLoading || !profile) return;
    for (const a of achievements) {
      const met = conditions[a.id]?.met;
      if (!met || earned.has(a.id) || syncing.current.has(a.id)) continue;
      syncing.current.add(a.id);
      award.mutate(a.id, { onError: () => syncing.current.delete(a.id) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, profile, completedAssets, systemsStarted, journeyComplete, activeDays, premiumOwned, earned.size]);

  return {
    states,
    unlockedCount: states.filter((s) => s.unlocked).length,
    total: states.length,
    isLoading,
  };
}