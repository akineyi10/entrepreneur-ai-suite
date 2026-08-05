-- 1) Move the privileged accessor into the non-API `private` schema.
DROP FUNCTION IF EXISTS public.get_asset_content(text);

CREATE OR REPLACE FUNCTION private.get_asset_content(_asset_id text)
RETURNS TABLE(steps text[], ai_prompt text, example text, mistakes text[])
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT a.steps, a.ai_prompt, a.example, a.mistakes
  FROM public.assets a
  WHERE a.id = _asset_id
    AND (
      NOT EXISTS (
        SELECT 1 FROM public.product_assets pa
        JOIN public.products p ON p.slug = pa.product_slug
        WHERE pa.asset_id = a.id AND p.access_type = 'Premium'
      )
      OR EXISTS (
        SELECT 1 FROM public.entitlements e
        JOIN public.product_assets pa ON pa.product_slug = e.product_slug
        WHERE pa.asset_id = a.id
          AND e.user_id = auth.uid()
          AND e.status = 'active'
      )
      OR private.has_role(auth.uid(), 'admin'::app_role)
    );
$$;

REVOKE ALL ON FUNCTION private.get_asset_content(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.get_asset_content(text) TO authenticated, service_role;

-- 2) Public entry point runs as the caller (SECURITY INVOKER) and only ever
--    returns content for the authenticated caller.
CREATE OR REPLACE FUNCTION public.get_asset_content(_asset_id text)
RETURNS TABLE(steps text[], ai_prompt text, example text, mistakes text[])
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $$
  SELECT g.steps, g.ai_prompt, g.example, g.mistakes
  FROM private.get_asset_content(_asset_id) g
  WHERE auth.uid() IS NOT NULL;
$$;

REVOKE ALL ON FUNCTION public.get_asset_content(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_asset_content(text) TO authenticated, service_role;

-- 3) Premium columns stay unreadable through the Data API; re-assert the
--    column-scoped catalogue grants and limit public reads to published rows.
REVOKE SELECT ON public.assets FROM anon, authenticated;
GRANT SELECT (
  id, title, subtitle, type, category, version, status, tags,
  summary, purpose, why_it_matters, when_to_use, related, created_at, updated_at
) ON public.assets TO anon, authenticated;
GRANT ALL ON public.assets TO service_role;

DROP POLICY IF EXISTS assets_public_read ON public.assets;
CREATE POLICY assets_public_read ON public.assets
  FOR SELECT
  USING (status = 'Published' OR public.has_role(auth.uid(), 'admin'::app_role));