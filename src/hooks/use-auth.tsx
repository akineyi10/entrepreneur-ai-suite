import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  business_name: string | null;
  industry: string | null;
  business_stage: string | null;
  primary_goal: string | null;
  role_label: string | null;
  experience_level: string | null;
  time_zone: string | null;
  theme: string;
  learning_pace: string;
  onboarding_completed_at: string | null;
  marketing_emails: boolean;
  weekly_review_emails: boolean;
  notify_product_updates: boolean;
  notify_new_assets: boolean;
  notify_milestones: boolean;
  notify_achievements: boolean;
  notify_recommendations: boolean;
}

interface AuthValue {
  session: Session | null;
  user: User | null;
  userId: string | null;
  loading: boolean;
  profile: Profile | null;
  isAdmin: boolean;
  displayName: string;
}

const AuthContext = createContext<AuthValue>({
  session: null,
  user: null,
  userId: null,
  loading: true,
  profile: null,
  isAdmin: false,
  displayName: "founder",
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    let active = true;

    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      setLoading(false);
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setLoading(false);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [queryClient, router]);

  const userId = session?.user.id ?? null;

  const { data: profile = null } = useQuery({
    queryKey: ["profile", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<Profile | null> => {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id,email,full_name,business_name,industry,business_stage,primary_goal,role_label,experience_level,time_zone,theme,learning_pace,onboarding_completed_at,marketing_emails,weekly_review_emails,notify_product_updates,notify_new_assets,notify_milestones,notify_achievements,notify_recommendations",
        )
        .eq("id", userId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: isAdmin = false } = useQuery({
    queryKey: ["is-admin", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId!)
        .eq("role", "admin")
        .maybeSingle();
      if (error) throw error;
      return Boolean(data);
    },
  });

  const value = useMemo<AuthValue>(() => {
    const name =
      profile?.full_name ||
      (session?.user.user_metadata?.["full_name"] as string | undefined) ||
      session?.user.email?.split("@")[0] ||
      "founder";
    return {
      session,
      user: session?.user ?? null,
      userId,
      loading,
      profile,
      isAdmin,
      displayName: name,
    };
  }, [session, userId, loading, profile, isAdmin]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

/** Signs out and clears every cached protected query. */
export async function signOutCleanly(queryClient: { cancelQueries: () => Promise<void>; clear: () => void }) {
  await queryClient.cancelQueries();
  queryClient.clear();
  await supabase.auth.signOut();
}