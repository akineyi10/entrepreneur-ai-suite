CREATE TABLE public.defense_orgs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sector text NOT NULL DEFAULT 'Government contractor',
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TYPE public.defense_role AS ENUM ('owner','admin','analyst','viewer');

CREATE TABLE public.defense_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.defense_orgs(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.defense_role NOT NULL DEFAULT 'owner',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, user_id)
);

CREATE OR REPLACE FUNCTION public.defense_is_member(_org uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.defense_members m WHERE m.org_id = _org AND m.user_id = auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.defense_can_write(_org uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.defense_members m
    WHERE m.org_id = _org AND m.user_id = auth.uid() AND m.role IN ('owner','admin','analyst')
  );
$$;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.defense_orgs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.defense_members TO authenticated;
GRANT ALL ON public.defense_orgs TO service_role;
GRANT ALL ON public.defense_members TO service_role;
GRANT EXECUTE ON FUNCTION public.defense_is_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.defense_can_write(uuid) TO authenticated;

ALTER TABLE public.defense_orgs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.defense_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "orgs read" ON public.defense_orgs FOR SELECT TO authenticated USING (public.defense_is_member(id));
CREATE POLICY "orgs insert" ON public.defense_orgs FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid());
CREATE POLICY "orgs update" ON public.defense_orgs FOR UPDATE TO authenticated USING (public.defense_can_write(id)) WITH CHECK (public.defense_can_write(id));

CREATE POLICY "members read" ON public.defense_members FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.defense_is_member(org_id));
CREATE POLICY "members insert" ON public.defense_members FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() OR public.defense_can_write(org_id));
CREATE POLICY "members update" ON public.defense_members FOR UPDATE TO authenticated USING (public.defense_can_write(org_id)) WITH CHECK (public.defense_can_write(org_id));
CREATE POLICY "members delete" ON public.defense_members FOR DELETE TO authenticated USING (public.defense_can_write(org_id));

CREATE TRIGGER defense_orgs_set_updated_at BEFORE UPDATE ON public.defense_orgs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.defense_ai_systems (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.defense_orgs(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  system_owner text NOT NULL DEFAULT '',
  environment text NOT NULL DEFAULT 'Production',
  data_sensitivity text NOT NULL DEFAULT 'Internal',
  vendor text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Active',
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.defense_risks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.defense_orgs(id) ON DELETE CASCADE,
  ai_system_id uuid REFERENCES public.defense_ai_systems(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Model risk',
  severity text NOT NULL DEFAULT 'Medium',
  likelihood text NOT NULL DEFAULT 'Possible',
  impact text NOT NULL DEFAULT 'Moderate',
  risk_owner text NOT NULL DEFAULT '',
  mitigation_plan text NOT NULL DEFAULT '',
  assessment_status text NOT NULL DEFAULT 'Draft',
  review_date date,
  source text NOT NULL DEFAULT 'human',
  verified boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.defense_findings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.defense_orgs(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  severity text NOT NULL DEFAULT 'Medium',
  affected_system text NOT NULL DEFAULT '',
  ai_system_id uuid REFERENCES public.defense_ai_systems(id) ON DELETE SET NULL,
  detection_source text NOT NULL DEFAULT 'Manual review',
  status text NOT NULL DEFAULT 'Open',
  assigned_to text NOT NULL DEFAULT '',
  detected_on date NOT NULL DEFAULT current_date,
  due_date date,
  remediation_notes text NOT NULL DEFAULT '',
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.defense_frameworks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.defense_orgs(id) ON DELETE CASCADE,
  name text NOT NULL,
  version text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'In progress',
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.defense_controls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.defense_orgs(id) ON DELETE CASCADE,
  framework_id uuid NOT NULL REFERENCES public.defense_frameworks(id) ON DELETE CASCADE,
  control_ref text NOT NULL,
  title text NOT NULL,
  requirement text NOT NULL DEFAULT '',
  control_status text NOT NULL DEFAULT 'Not assessed',
  responsible_owner text NOT NULL DEFAULT '',
  gap_status text NOT NULL DEFAULT 'Unknown',
  remediation_task text NOT NULL DEFAULT '',
  remediation_status text NOT NULL DEFAULT 'Not started',
  review_date date,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.defense_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.defense_orgs(id) ON DELETE CASCADE,
  title text NOT NULL,
  evidence_type text NOT NULL DEFAULT 'Policy',
  control_id uuid REFERENCES public.defense_controls(id) ON DELETE SET NULL,
  risk_id uuid REFERENCES public.defense_risks(id) ON DELETE SET NULL,
  evidence_owner text NOT NULL DEFAULT '',
  version text NOT NULL DEFAULT 'v1',
  storage_path text,
  file_name text,
  file_size integer,
  review_date date,
  expires_on date,
  verification_status text NOT NULL DEFAULT 'Unverified',
  notes text NOT NULL DEFAULT '',
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.defense_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.defense_orgs(id) ON DELETE CASCADE,
  title text NOT NULL,
  agency text NOT NULL DEFAULT '',
  solicitation_number text NOT NULL DEFAULT '',
  naics text NOT NULL DEFAULT '',
  set_aside text NOT NULL DEFAULT '',
  response_deadline date,
  contract_type text NOT NULL DEFAULT '',
  contract_value_label text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Reviewing',
  fit_assessment text NOT NULL DEFAULT 'Unassessed',
  fit_rationale text NOT NULL DEFAULT '',
  requirements_summary text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  tracked boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  source_url text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.defense_rfp_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.defense_orgs(id) ON DELETE CASCADE,
  title text NOT NULL,
  solicitation_number text NOT NULL DEFAULT '',
  opportunity_id uuid REFERENCES public.defense_opportunities(id) ON DELETE SET NULL,
  source_name text NOT NULL DEFAULT '',
  source_text text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Draft',
  ai_model text,
  analysis jsonb NOT NULL DEFAULT '{}'::jsonb,
  review_status text NOT NULL DEFAULT 'Awaiting human review',
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.defense_intel (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.defense_orgs(id) ON DELETE CASCADE,
  title text NOT NULL,
  source text NOT NULL DEFAULT '',
  source_url text,
  published_on date,
  category text NOT NULL DEFAULT 'Cyber threat',
  severity text NOT NULL DEFAULT 'Medium',
  summary text NOT NULL DEFAULT '',
  sector_context text NOT NULL DEFAULT '',
  recommended_actions text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'New',
  is_demo boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['defense_ai_systems','defense_risks','defense_findings','defense_frameworks','defense_controls','defense_evidence','defense_opportunities','defense_rfp_analyses','defense_intel'] LOOP
    EXECUTE format('CREATE INDEX %1$s_org_idx ON public.%1$s(org_id)', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%1$s TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%1$s TO service_role', t);
    EXECUTE format('ALTER TABLE public.%1$s ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "%1$s read" ON public.%1$s FOR SELECT TO authenticated USING (public.defense_is_member(org_id))', t);
    EXECUTE format('CREATE POLICY "%1$s insert" ON public.%1$s FOR INSERT TO authenticated WITH CHECK (public.defense_can_write(org_id))', t);
    EXECUTE format('CREATE POLICY "%1$s update" ON public.%1$s FOR UPDATE TO authenticated USING (public.defense_can_write(org_id)) WITH CHECK (public.defense_can_write(org_id))', t);
    EXECUTE format('CREATE POLICY "%1$s delete" ON public.%1$s FOR DELETE TO authenticated USING (public.defense_can_write(org_id))', t);
    EXECUTE format('CREATE TRIGGER %1$s_set_updated_at BEFORE UPDATE ON public.%1$s FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()', t);
  END LOOP;
END $$;

CREATE TABLE public.defense_audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.defense_orgs(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  entity text NOT NULL,
  entity_id uuid,
  action text NOT NULL,
  detail text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX defense_audit_events_org_idx ON public.defense_audit_events(org_id, created_at DESC);
GRANT SELECT, INSERT ON public.defense_audit_events TO authenticated;
GRANT ALL ON public.defense_audit_events TO service_role;
ALTER TABLE public.defense_audit_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit read" ON public.defense_audit_events FOR SELECT TO authenticated USING (public.defense_is_member(org_id));
CREATE POLICY "audit insert" ON public.defense_audit_events FOR INSERT TO authenticated WITH CHECK (public.defense_can_write(org_id) AND actor_id = auth.uid());

CREATE TABLE public.defense_readiness_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.defense_orgs(id) ON DELETE CASCADE,
  captured_on date NOT NULL DEFAULT current_date,
  score integer NOT NULL,
  basis jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, captured_on)
);
GRANT SELECT, INSERT, UPDATE ON public.defense_readiness_snapshots TO authenticated;
GRANT ALL ON public.defense_readiness_snapshots TO service_role;
ALTER TABLE public.defense_readiness_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "readiness read" ON public.defense_readiness_snapshots FOR SELECT TO authenticated USING (public.defense_is_member(org_id));
CREATE POLICY "readiness insert" ON public.defense_readiness_snapshots FOR INSERT TO authenticated WITH CHECK (public.defense_can_write(org_id));
CREATE POLICY "readiness update" ON public.defense_readiness_snapshots FOR UPDATE TO authenticated USING (public.defense_can_write(org_id)) WITH CHECK (public.defense_can_write(org_id));