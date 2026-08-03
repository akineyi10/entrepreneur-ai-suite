GRANT SELECT ON public.assets TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.assets TO authenticated;
GRANT ALL ON public.assets TO service_role;

GRANT SELECT ON public.business_systems TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.business_systems TO authenticated;
GRANT ALL ON public.business_systems TO service_role;