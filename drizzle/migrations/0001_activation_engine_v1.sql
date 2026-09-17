-- Activation Engine V1: business profile detail, assessment, roadmaps, milestones, saved outputs.

CREATE TABLE public.business_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name text,
  has_business_name boolean NOT NULL DEFAULT true,
  industry text,
  market_location text,
  business_stage text,
  website text,
  target_customer text,
  business_model text,
  customer_problem text,
  primary_offer text,
  offer_status text,
  pricing_status text,
  revenue_stage text,
  revenue_model text,
  acquisition_channel text,
  growth_challenge text,
  primary_objective text,
  target_timeframe text,
  biggest_obstacle text,
  qualification jsonb NOT NULL DEFAULT '{}'::jsonb,
  setup_completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.business_profiles TO authenticated;
GRANT ALL ON public.business_profiles TO service_role;
ALTER TABLE public.business_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "business_profiles_select_own" ON public.business_profiles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "business_profiles_insert_own" ON public.business_profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "business_profiles_update_own" ON public.business_profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER business_profiles_set_updated_at BEFORE UPDATE ON public.business_profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.business_assessments (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  areas jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.business_assessments TO authenticated;
GRANT ALL ON public.business_assessments TO service_role;
ALTER TABLE public.business_assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "business_assessments_select_own" ON public.business_assessments FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "business_assessments_insert_own" ON public.business_assessments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "business_assessments_update_own" ON public.business_assessments FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER business_assessments_set_updated_at BEFORE UPDATE ON public.business_assessments FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.roadmaps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_id text NOT NULL,
  title text NOT NULL DEFAULT '',
  business_stage text,
  system_slug text,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX roadmaps_user_status_idx ON public.roadmaps (user_id, status);
CREATE UNIQUE INDEX roadmaps_one_active_per_user ON public.roadmaps (user_id) WHERE status = 'active';

GRANT SELECT, INSERT, UPDATE, DELETE ON public.roadmaps TO authenticated;
GRANT ALL ON public.roadmaps TO service_role;
ALTER TABLE public.roadmaps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "roadmaps_select_own" ON public.roadmaps FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "roadmaps_insert_own" ON public.roadmaps FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "roadmaps_update_own" ON public.roadmaps FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER roadmaps_set_updated_at BEFORE UPDATE ON public.roadmaps FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.roadmap_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  roadmap_id uuid NOT NULL REFERENCES public.roadmaps(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  milestone_key text NOT NULL DEFAULT '',
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  why_it_matters text NOT NULL DEFAULT '',
  estimated_minutes integer NOT NULL DEFAULT 20,
  system_slug text,
  asset_ids text[] NOT NULL DEFAULT '{}',
  output_type text,
  status text NOT NULL DEFAULT 'not_started',
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX roadmap_milestones_roadmap_idx ON public.roadmap_milestones (roadmap_id, position);
CREATE INDEX roadmap_milestones_user_idx ON public.roadmap_milestones (user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.roadmap_milestones TO authenticated;
GRANT ALL ON public.roadmap_milestones TO service_role;
ALTER TABLE public.roadmap_milestones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "roadmap_milestones_select_own" ON public.roadmap_milestones FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "roadmap_milestones_insert_own" ON public.roadmap_milestones FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "roadmap_milestones_update_own" ON public.roadmap_milestones FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER roadmap_milestones_set_updated_at BEFORE UPDATE ON public.roadmap_milestones FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.business_outputs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  roadmap_id uuid REFERENCES public.roadmaps(id) ON DELETE SET NULL,
  milestone_id uuid REFERENCES public.roadmap_milestones(id) ON DELETE SET NULL,
  output_type text NOT NULL DEFAULT 'note',
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT 'customer',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX business_outputs_user_idx ON public.business_outputs (user_id, updated_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.business_outputs TO authenticated;
GRANT ALL ON public.business_outputs TO service_role;
ALTER TABLE public.business_outputs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "business_outputs_select_own" ON public.business_outputs FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "business_outputs_insert_own" ON public.business_outputs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "business_outputs_update_own" ON public.business_outputs FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "business_outputs_delete_own" ON public.business_outputs FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE TRIGGER business_outputs_set_updated_at BEFORE UPDATE ON public.business_outputs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
