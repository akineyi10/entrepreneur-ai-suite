-- 1) entitlements & orders: read-only from the browser
DROP POLICY IF EXISTS "Members manage their own entitlements" ON public.entitlements;
CREATE POLICY "Members read own entitlements" ON public.entitlements
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins read all entitlements" ON public.entitlements
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
REVOKE INSERT, UPDATE, DELETE ON public.entitlements FROM authenticated, anon;
GRANT SELECT ON public.entitlements TO authenticated;
GRANT ALL ON public.entitlements TO service_role;

DROP POLICY IF EXISTS "Members manage their own orders" ON public.orders;
CREATE POLICY "Members read own orders" ON public.orders
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins read all orders" ON public.orders
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
REVOKE INSERT, UPDATE, DELETE ON public.orders FROM authenticated, anon;
GRANT SELECT ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;

-- 2) trigger helper functions must not be callable by API roles
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;

-- 3) premium asset body content is no longer publicly selectable
REVOKE SELECT ON public.assets FROM anon, authenticated;
GRANT SELECT (
  id, title, subtitle, type, category, version, status, tags, summary,
  purpose, why_it_matters, when_to_use, related, created_at, updated_at
) ON public.assets TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.assets TO authenticated;
GRANT ALL ON public.assets TO service_role;

CREATE OR REPLACE FUNCTION public.get_asset_content(_asset_id text)
RETURNS TABLE (steps text[], ai_prompt text, example text, mistakes text[])
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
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
      OR public.has_role(auth.uid(), 'admin'::app_role)
    );
$$;
REVOKE ALL ON FUNCTION public.get_asset_content(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_asset_content(text) TO anon, authenticated;