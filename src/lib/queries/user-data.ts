import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export interface NoteRecord {
  id: string;
  title: string;
  body: string;
  updated_at: string;
}

export interface GoalRecord {
  goal_id: string;
  selected: boolean;
  progress: number;
}

export interface ProgressRecord {
  entity_type: string;
  entity_id: string;
  progress: number;
  status: string;
  detail: string | null;
  updated_at: string;
}

/* ------------------------------------------------------------------ favorites */

export function useFavorites() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["favorites", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<string[]> => {
      const { data, error } = await supabase.from("favorites").select("asset_id");
      if (error) throw error;
      return (data ?? []).map((r) => r.asset_id);
    },
  });

  const ids = query.data ?? [];

  const toggle = useMutation({
    mutationFn: async (assetId: string) => {
      if (!userId) throw new Error("You need to be signed in.");
      if (ids.includes(assetId)) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("asset_id", assetId)
          .eq("user_id", userId);
        if (error) throw error;
        return false;
      }
      const { error } = await supabase
        .from("favorites")
        .insert({ asset_id: assetId, user_id: userId });
      if (error) throw error;
      return true;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["favorites", userId] }),
  });

  return { ids, isLoading: query.isLoading, error: query.error, toggle };
}

/* ---------------------------------------------------------------------- notes */

export function useNotes() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["notes", userId] });

  const query = useQuery({
    queryKey: ["notes", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<NoteRecord[]> => {
      const { data, error } = await supabase
        .from("notes")
        .select("id,title,body,updated_at")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("You need to be signed in.");
      const { data, error } = await supabase
        .from("notes")
        .insert({ user_id: userId })
        .select("id,title,body,updated_at")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: async ({ id, ...patch }: { id: string; title?: string; body?: string }) => {
      const { error } = await supabase.from("notes").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("notes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  return { notes: query.data ?? [], isLoading: query.isLoading, error: query.error, create, update, remove };
}

/* ---------------------------------------------------------------------- goals */

export function useGoals() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["goals", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<GoalRecord[]> => {
      const { data, error } = await supabase.from("user_goals").select("goal_id,selected,progress");
      if (error) throw error;
      return data ?? [];
    },
  });

  const save = useMutation({
    mutationFn: async (goal: { goal_id: string; selected?: boolean; progress?: number }) => {
      if (!userId) throw new Error("You need to be signed in.");
      const existing = (query.data ?? []).find((g) => g.goal_id === goal.goal_id);
      const { error } = await supabase.from("user_goals").upsert(
        {
          user_id: userId,
          goal_id: goal.goal_id,
          selected: goal.selected ?? existing?.selected ?? true,
          progress: goal.progress ?? existing?.progress ?? 0,
        },
        { onConflict: "user_id,goal_id" },
      );
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals", userId] }),
  });

  return { goals: query.data ?? [], isLoading: query.isLoading, error: query.error, save };
}

/* ------------------------------------------------------------------- progress */

export function useProgress() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["progress", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<ProgressRecord[]> => {
      const { data, error } = await supabase
        .from("user_progress")
        .select("entity_type,entity_id,progress,status,detail,updated_at")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const save = useMutation({
    mutationFn: async (record: {
      entity_type: string;
      entity_id: string;
      progress: number;
      status?: string;
      detail?: string;
    }) => {
      if (!userId) throw new Error("You need to be signed in.");
      const { error } = await supabase.from("user_progress").upsert(
        {
          user_id: userId,
          status: "in_progress",
          ...record,
        },
        { onConflict: "user_id,entity_type,entity_id" },
      );
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["progress", userId] }),
  });

  return { records: query.data ?? [], isLoading: query.isLoading, error: query.error, save };
}

/* ------------------------------------------------------------ recently viewed */

export function useRecentlyViewed() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["recently-viewed", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<{ asset_id: string; viewed_at: string }[]> => {
      const { data, error } = await supabase
        .from("recently_viewed")
        .select("asset_id,viewed_at")
        .order("viewed_at", { ascending: false })
        .limit(12);
      if (error) throw error;
      return data ?? [];
    },
  });

  const record = useMutation({
    mutationFn: async (assetId: string) => {
      if (!userId) return;
      const { error } = await supabase
        .from("recently_viewed")
        .upsert(
          { user_id: userId, asset_id: assetId, viewed_at: new Date().toISOString() },
          { onConflict: "user_id,asset_id" },
        );
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["recently-viewed", userId] }),
  });

  return { items: query.data ?? [], isLoading: query.isLoading, record };
}