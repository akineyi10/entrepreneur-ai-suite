ALTER TABLE public.assets
  ADD COLUMN IF NOT EXISTS author_label text NOT NULL DEFAULT 'Content team',
  ADD COLUMN IF NOT EXISTS reviewer_label text,
  ADD COLUMN IF NOT EXISTS published_at timestamptz;

UPDATE public.assets SET published_at = updated_at WHERE status = 'Published' AND published_at IS NULL;

GRANT SELECT (author_label, reviewer_label, published_at) ON public.assets TO anon, authenticated;
GRANT UPDATE (author_label, reviewer_label, published_at) ON public.assets TO authenticated;

GRANT INSERT, UPDATE, DELETE ON public.asset_versions TO authenticated;
GRANT ALL ON public.asset_versions TO service_role;

DROP POLICY IF EXISTS asset_versions_admin_write ON public.asset_versions;
CREATE POLICY asset_versions_admin_write ON public.asset_versions
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));