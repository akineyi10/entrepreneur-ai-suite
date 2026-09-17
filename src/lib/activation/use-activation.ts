import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { track } from "@/lib/analytics";
import { generateRoadmap, type AssessmentAreas } from "./catalog";

/* ------------------------------------------------------------------ types */

export interface BusinessProfileRecord {
  user_id: string;
  business_name: string | null;
  has_business_name: boolean;
  industry: string | null;
  market_location: string | null;
  business_stage: string | null;
  website: string | null;
  target_customer: string | null;
  business_model: string | null;
  customer_problem: string | null;
  primary_offer: string | null;
  offer_status: string | null;
  pricing_status: string | null;
  revenue_stage: string | null;
  revenue_model: string | null;
  acquisition_channel: string | null;
  growth_challenge: string | null;
  primary_objective: string | null;
  target_timeframe: string | null;
  biggest_obstacle: string | null;
  qualification: Record<string, string>;
  setup_completed_at: string | null;
  updated_at: string;
}

export type BusinessProfilePatch = Partial<Omit<BusinessProfileRecord, "user_id" | "updated_at">>;

export interface RoadmapRecord {
  id: string;
  goal_id: string;
  title: string;
  business_stage: string | null;
  system_slug: string | null;
  status: string;
  created_at: string;
}

export interface MilestoneRecord {
  id: string;
  roadmap_id: string;
  position: number;
  milestone_key: string;
  title: string;
  description: string;
  why_it_matters: string;
  estimated_minutes: number;
  system_slug: string | null;
  asset_ids: string[];
  output_type: string | null;
  status: string;
  completed_at: string | null;
}

export interface BusinessOutputRecord {
  id: string;
  roadmap_id: string | null;
  milestone_id: string | null;
  output_type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

/* -------------------------------------------------------- business profile */

export function useBusinessProfile() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  const key = ["business-profile", userId];

  const query = useQuery({
    queryKey: key,
    enabled: Boolean(userId),
    queryFn: async (): Promise<BusinessProfileRecord | null> => {
      const { data, error } = await supabase
        .from("business_profiles")
        .select("*")
        .eq("user_id", userId!)
        .maybeSingle();
      if (error) throw error;
      return (data as BusinessProfileRecord | null) ?? null;
    },
  });

  const save = useMutation({
    mutationFn: async (patch: BusinessProfilePatch) => {
      if (!userId) throw new Error("You need to be signed in.");
      const existing = Boolean(query.data);
      const { error } = await supabase
        .from("business_profiles")
        .upsert({ user_id: userId, ...patch }, { onConflict: "user_id" });
      if (error) throw error;
      track(existing ? "business_profile_updated" : "business_profile_created", {
        business_stage: patch.business_stage ?? query.data?.business_stage ?? undefined,
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  return { profile: query.data ?? null, isLoading: query.isLoading, error: query.error, save };
}

/* ------------------------------------------------------------- assessment */

export interface AssessmentRecord {
  areas: AssessmentAreas;
  completed_at: string | null;
}

export function useAssessment() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  const key = ["business-assessment", userId];

  const query = useQuery({
    queryKey: key,
    enabled: Boolean(userId),
    queryFn: async (): Promise<AssessmentRecord | null> => {
      const { data, error } = await supabase
        .from("business_assessments")
        .select("areas,completed_at")
        .eq("user_id", userId!)
        .maybeSingle();
      if (error) throw error;
      return data ? { areas: (data.areas ?? {}) as AssessmentAreas, completed_at: data.completed_at } : null;
    },
  });

  const save = useMutation({
    mutationFn: async (input: { areas: AssessmentAreas; complete?: boolean }) => {
      if (!userId) throw new Error("You need to be signed in.");
      const { error } = await supabase.from("business_assessments").upsert(
        {
          user_id: userId,
          areas: input.areas,
          completed_at: input.complete ? new Date().toISOString() : (query.data?.completed_at ?? null),
        },
        { onConflict: "user_id" },
      );
      if (error) throw error;
      if (input.complete) track("assessment_completed", {});
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  return { assessment: query.data ?? null, isLoading: query.isLoading, error: query.error, save };
}

/* ---------------------------------------------------------------- roadmap */

export function useRoadmap() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  const key = ["roadmap", userId];
  const invalidate = () => queryClient.invalidateQueries({ queryKey: key });

  const query = useQuery({
    queryKey: key,
    enabled: Boolean(userId),
    queryFn: async (): Promise<{ roadmap: RoadmapRecord | null; milestones: MilestoneRecord[] }> => {
      const { data: roadmaps, error } = await supabase
        .from("roadmaps")
        .select("id,goal_id,title,business_stage,system_slug,status,created_at")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(1);
      if (error) throw error;
      const roadmap = (roadmaps?.[0] as RoadmapRecord | undefined) ?? null;
      if (!roadmap) return { roadmap: null, milestones: [] };

      const { data: milestones, error: milestoneError } = await supabase
        .from("roadmap_milestones")
        .select(
          "id,roadmap_id,position,milestone_key,title,description,why_it_matters,estimated_minutes,system_slug,asset_ids,output_type,status,completed_at",
        )
        .eq("roadmap_id", roadmap.id)
        .order("position");
      if (milestoneError) throw milestoneError;
      return { roadmap, milestones: (milestones ?? []) as MilestoneRecord[] };
    },
  });

  const roadmap = query.data?.roadmap ?? null;
  const milestones = query.data?.milestones ?? [];
  const completed = milestones.filter((m) => m.status === "completed").length;
  const total = milestones.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const current = milestones.find((m) => m.status !== "completed" && m.status !== "skipped") ?? null;
  const upcoming = current
    ? milestones.filter((m) => m.position > current.position && m.status !== "completed").slice(0, 2)
    : [];

  /** Deterministically builds and activates a roadmap for a goal + stage. */
  const generate = useMutation({
    mutationFn: async (input: { goalId: string; stage: string | null; title?: string; assessment?: AssessmentAreas }) => {
      if (!userId) throw new Error("You need to be signed in.");
      const plan = generateRoadmap(
        input.assessment
          ? { goalId: input.goalId, stage: input.stage, assessment: input.assessment }
          : { goalId: input.goalId, stage: input.stage },
      );
      if (!plan) throw new Error("no-mapping");

      // Preserve history: archive the previous active roadmap, never delete it.
      if (roadmap) {
        const { error } = await supabase.from("roadmaps").update({ status: "archived" }).eq("id", roadmap.id);
        if (error) throw error;
      }

      const { data: created, error: createError } = await supabase
        .from("roadmaps")
        .insert({
          user_id: userId,
          goal_id: input.goalId,
          title: input.title ?? "",
          business_stage: input.stage,
          system_slug: plan.systemSlug,
          status: "active",
        })
        .select("id")
        .single();
      if (createError) throw createError;

      const { error: milestoneError } = await supabase.from("roadmap_milestones").insert(
        plan.milestones.map((m) => ({
          roadmap_id: created.id,
          user_id: userId,
          position: m.position,
          milestone_key: m.key,
          title: m.title,
          description: m.description,
          why_it_matters: m.whyItMatters,
          estimated_minutes: m.estimatedMinutes,
          system_slug: m.systemSlug,
          asset_ids: m.assetIds,
          output_type: m.outputType,
        })),
      );
      if (milestoneError) throw milestoneError;

      track("roadmap_generated", { goal_type: input.goalId, business_stage: input.stage ?? undefined, milestones: plan.milestones.length });
      return created.id;
    },
    onSuccess: invalidate,
  });

  const setMilestoneStatus = useMutation({
    mutationFn: async (input: { id: string; status: "not_started" | "in_progress" | "completed" | "skipped" }) => {
      const { error } = await supabase
        .from("roadmap_milestones")
        .update({
          status: input.status,
          completed_at: input.status === "completed" ? new Date().toISOString() : null,
        })
        .eq("id", input.id);
      if (error) throw error;
      if (input.status === "in_progress") track("next_action_started", {});
      if (input.status === "completed") track("milestone_completed", {});
    },
    onSuccess: invalidate,
  });

  return {
    roadmap,
    milestones,
    completed,
    total,
    percent,
    current,
    upcoming,
    isLoading: query.isLoading,
    error: query.error,
    generate,
    setMilestoneStatus,
    refetch: query.refetch,
  };
}

/* -------------------------------------------------------- business outputs */

export function useBusinessOutputs() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  const key = ["business-outputs", userId];
  const invalidate = () => queryClient.invalidateQueries({ queryKey: key });

  const query = useQuery({
    queryKey: key,
    enabled: Boolean(userId),
    queryFn: async (): Promise<BusinessOutputRecord[]> => {
      const { data, error } = await supabase
        .from("business_outputs")
        .select("id,roadmap_id,milestone_id,output_type,title,content,created_at,updated_at")
        .order("updated_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return (data ?? []) as BusinessOutputRecord[];
    },
  });

  const save = useMutation({
    mutationFn: async (input: {
      id?: string;
      title: string;
      content: string;
      output_type: string;
      roadmap_id?: string | null;
      milestone_id?: string | null;
    }) => {
      if (!userId) throw new Error("You need to be signed in.");
      if (input.id) {
        const { error } = await supabase
          .from("business_outputs")
          .update({ title: input.title, content: input.content })
          .eq("id", input.id);
        if (error) throw error;
        track("business_output_updated", { output_type: input.output_type });
        return input.id;
      }
      const { data, error } = await supabase
        .from("business_outputs")
        .insert({
          user_id: userId,
          title: input.title,
          content: input.content,
          output_type: input.output_type,
          roadmap_id: input.roadmap_id ?? null,
          milestone_id: input.milestone_id ?? null,
        })
        .select("id")
        .single();
      if (error) throw error;
      track("business_output_saved", { output_type: input.output_type });
      return data.id;
    },
    onSuccess: invalidate,
  });

  return { outputs: query.data ?? [], isLoading: query.isLoading, error: query.error, save };
}

/* ------------------------------------------------------------- activation */

export function useActivationState() {
  const { profile: businessProfile, isLoading: profileLoading } = useBusinessProfile();
  const roadmap = useRoadmap();

  const setupComplete = Boolean(
    businessProfile?.setup_completed_at &&
      businessProfile.industry &&
      businessProfile.business_stage &&
      businessProfile.primary_objective,
  );

  return {
    businessProfile,
    roadmap,
    setupComplete,
    hasRoadmap: Boolean(roadmap.roadmap),
    activated: setupComplete && roadmap.completed > 0,
    isLoading: profileLoading || roadmap.isLoading,
  };
}
