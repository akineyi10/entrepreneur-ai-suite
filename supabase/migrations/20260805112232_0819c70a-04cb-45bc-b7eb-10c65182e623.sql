GRANT SELECT (
  id, title, subtitle, type, category, version, status, tags, summary,
  purpose, why_it_matters, when_to_use, related, created_at, updated_at,
  difficulty, estimated_minutes, featured, download_url, sort_order,
  author_label, reviewer_label, published_at
) ON public.assets TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON public.assets TO authenticated;
GRANT ALL ON public.assets TO service_role;