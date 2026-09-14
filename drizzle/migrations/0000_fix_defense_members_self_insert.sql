CREATE OR REPLACE FUNCTION private.defense_can_bootstrap(_org uuid, _user uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, private
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.defense_orgs o
    WHERE o.id = _org AND o.created_by = _user
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.defense_members m WHERE m.org_id = _org
  );
$$;

REVOKE ALL ON FUNCTION private.defense_can_bootstrap(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.defense_can_bootstrap(uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.defense_can_bootstrap(_org uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT CASE WHEN auth.uid() IS NULL THEN false
              ELSE private.defense_can_bootstrap(_org, auth.uid()) END;
$$;

REVOKE ALL ON FUNCTION public.defense_can_bootstrap(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.defense_can_bootstrap(uuid) TO authenticated;

DROP POLICY IF EXISTS "members insert" ON public.defense_members;

CREATE POLICY "members insert" ON public.defense_members
FOR INSERT TO authenticated
WITH CHECK (
  public.defense_can_write(org_id)
  OR (
    user_id = auth.uid()
    AND role = 'owner'::defense_role
    AND public.defense_can_bootstrap(org_id)
  )
);