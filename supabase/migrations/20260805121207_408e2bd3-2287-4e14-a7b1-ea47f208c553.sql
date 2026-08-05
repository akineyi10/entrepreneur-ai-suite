ALTER TABLE public.assets
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS collection_slug text,
  ADD COLUMN IF NOT EXISTS thumbnail_url text,
  ADD COLUMN IF NOT EXISTS hero_image_url text,
  ADD COLUMN IF NOT EXISTS seo_title text,
  ADD COLUMN IF NOT EXISTS seo_description text,
  ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'public';

UPDATE public.assets
SET slug = lower(regexp_replace(regexp_replace(title || '-' || id, '[^a-zA-Z0-9]+', '-', 'g'), '(^-+|-+$)', '', 'g'))
WHERE slug IS NULL OR slug = '';

ALTER TABLE public.assets ALTER COLUMN slug SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS assets_slug_key ON public.assets (slug);
CREATE INDEX IF NOT EXISTS assets_type_status_idx ON public.assets (type, status);
CREATE INDEX IF NOT EXISTS assets_category_idx ON public.assets (category);
CREATE INDEX IF NOT EXISTS assets_collection_idx ON public.assets (collection_slug);
CREATE INDEX IF NOT EXISTS assets_featured_idx ON public.assets (featured) WHERE featured;
CREATE INDEX IF NOT EXISTS assets_search_idx ON public.assets
  USING gin (to_tsvector('english', coalesce(title,'') || ' ' || coalesce(subtitle,'') || ' ' || coalesce(summary,'') || ' ' || coalesce(id,'')));

GRANT SELECT (slug, description, collection_slug, thumbnail_url, hero_image_url, seo_title, seo_description, visibility) ON public.assets TO anon, authenticated;
GRANT INSERT (slug, description, collection_slug, thumbnail_url, hero_image_url, seo_title, seo_description, visibility) ON public.assets TO authenticated;
GRANT UPDATE (slug, description, collection_slug, thumbnail_url, hero_image_url, seo_title, seo_description, visibility) ON public.assets TO authenticated;