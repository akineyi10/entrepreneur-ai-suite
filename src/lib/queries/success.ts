import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

/* --------------------------------------------------------------- profile */

export interface ProfilePatch {
  full_name?: string | null;
  business_name?: string | null;
  industry?: string | null;
  business_stage?: string | null;
  primary_goal?: string | null;
  role_label?: string | null;
  experience_level?: string | null;
  time_zone?: string | null;
  theme?: string;
  learning_pace?: string;
  onboarding_completed_at?: string | null;
  marketing_emails?: boolean;
  weekly_review_emails?: boolean;
  notify_product_updates?: boolean;
  notify_new_assets?: boolean;
  notify_milestones?: boolean;
  notify_achievements?: boolean;
  notify_recommendations?: boolean;
}

export function useProfileMutation() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (patch: ProfilePatch) => {
      if (!userId) throw new Error("You need to be signed in.");
      const { error } = await supabase.from("profiles").update(patch).eq("id", userId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile", userId] }),
  });
}

/* ---------------------------------------------------------- achievements */

export interface AchievementRecord {
  achievement_id: string;
  earned_at: string;
}

export function useAchievements() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["achievements", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<AchievementRecord[]> => {
      const { data, error } = await supabase
        .from("user_achievements")
        .select("achievement_id,earned_at")
        .order("earned_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const award = useMutation({
    mutationFn: async (achievementId: string) => {
      if (!userId) throw new Error("You need to be signed in.");
      const { error } = await supabase
        .from("user_achievements")
        .upsert({ user_id: userId, achievement_id: achievementId }, { onConflict: "user_id,achievement_id" });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["achievements", userId] }),
  });

  return {
    records: query.data ?? [],
    earned: new Set((query.data ?? []).map((r) => r.achievement_id)),
    isLoading: query.isLoading,
    error: query.error,
    award,
  };
}

/* ---------------------------------------------------------- notifications */

export interface NotificationRecord {
  id: string;
  category: string;
  title: string;
  body: string;
  link: string | null;
  read_at: string | null;
  created_at: string;
}

export function useNotifications() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["notifications", userId] });

  const query = useQuery({
    queryKey: ["notifications", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<NotificationRecord[]> => {
      const { data, error } = await supabase
        .from("notifications")
        .select("id,category,title,body,link,read_at,created_at")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data ?? [];
    },
  });

  const items = query.data ?? [];

  const create = useMutation({
    mutationFn: async (n: { category: string; title: string; body?: string; link?: string }) => {
      if (!userId) throw new Error("You need to be signed in.");
      const { error } = await supabase.from("notifications").insert({
        user_id: userId,
        category: n.category,
        title: n.title,
        body: n.body ?? "",
        link: n.link ?? null,
      });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const markRead = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("notifications")
        .update({ read_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const markAllRead = useMutation({
    mutationFn: async () => {
      if (!userId) return;
      const { error } = await supabase
        .from("notifications")
        .update({ read_at: new Date().toISOString() })
        .eq("user_id", userId)
        .is("read_at", null);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("notifications").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  return {
    items,
    unread: items.filter((n) => !n.read_at),
    isLoading: query.isLoading,
    error: query.error,
    create,
    markRead,
    markAllRead,
    remove,
  };
}

/* -------------------------------------------------------- weekly reviews */

export interface WeeklyReviewRecord {
  id: string;
  week_start: string;
  assets_completed: number;
  systems_started: number;
  goals_achieved: number;
  health_score: number;
  next_step: string;
  emailed_at: string | null;
}

/** Monday of the week containing `date`, as an ISO date string. */
export function weekStartOf(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay();
  d.setUTCDate(d.getUTCDate() - ((day + 6) % 7));
  return d.toISOString().slice(0, 10);
}

export function useWeeklyReviews() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["weekly-reviews", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<WeeklyReviewRecord[]> => {
      const { data, error } = await supabase
        .from("weekly_reviews")
        .select("id,week_start,assets_completed,systems_started,goals_achieved,health_score,next_step,emailed_at")
        .order("week_start", { ascending: false })
        .limit(12);
      if (error) throw error;
      return data ?? [];
    },
  });

  const save = useMutation({
    mutationFn: async (review: {
      week_start: string;
      assets_completed: number;
      systems_started: number;
      goals_achieved: number;
      health_score: number;
      next_step: string;
    }) => {
      if (!userId) throw new Error("You need to be signed in.");
      const { error } = await supabase
        .from("weekly_reviews")
        .upsert({ user_id: userId, ...review }, { onConflict: "user_id,week_start" });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["weekly-reviews", userId] }),
  });

  return { reviews: query.data ?? [], isLoading: query.isLoading, error: query.error, save };
}

/* ---------------------------------------------------------------- feedback */

export interface FeedbackRecord {
  id: string;
  kind: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export function useFeedback() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["feedback", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<FeedbackRecord[]> => {
      const { data, error } = await supabase
        .from("feedback")
        .select("id,kind,subject,message,status,created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const submit = useMutation({
    mutationFn: async (entry: { kind: string; subject: string; message: string }) => {
      if (!userId) throw new Error("You need to be signed in.");
      const { error } = await supabase.from("feedback").insert({ user_id: userId, ...entry });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["feedback", userId] }),
  });

  return { entries: query.data ?? [], isLoading: query.isLoading, error: query.error, submit };
}