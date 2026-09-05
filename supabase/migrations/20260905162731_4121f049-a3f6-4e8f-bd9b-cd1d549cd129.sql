CREATE SCHEMA IF NOT EXISTS private;

CREATE OR REPLACE FUNCTION private.defense_is_member(_org uuid, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.defense_members m WHERE m.org_id = _org AND m.user_id = _user);
$$;

CREATE OR REPLACE FUNCTION private.defense_can_write(_org uuid, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.defense_members m
    WHERE m.org_id = _org AND m.user_id = _user AND m.role IN ('owner','admin','analyst')
  );
$$;

REVOKE ALL ON FUNCTION private.defense_is_member(uuid, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.defense_can_write(uuid, uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.defense_is_member(_org uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT CASE WHEN auth.uid() IS NULL THEN false
              ELSE private.defense_is_member(_org, auth.uid()) END;
$$;

CREATE OR REPLACE FUNCTION public.defense_can_write(_org uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT CASE WHEN auth.uid() IS NULL THEN false
              ELSE private.defense_can_write(_org, auth.uid()) END;
$$;

REVOKE ALL ON FUNCTION public.defense_is_member(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.defense_can_write(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.defense_is_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.defense_can_write(uuid) TO authenticated;