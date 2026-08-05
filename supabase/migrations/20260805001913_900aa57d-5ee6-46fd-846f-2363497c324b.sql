CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Signed-in callers may only check their own roles. Trusted backend roles
  -- (service_role / superuser-owned jobs) may check any user.
  IF current_user NOT IN ('service_role', 'postgres', 'supabase_admin')
     AND (_user_id IS DISTINCT FROM auth.uid()) THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
END;
$$;

REVOKE ALL ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_asset_content(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_asset_content(text) TO authenticated, service_role;