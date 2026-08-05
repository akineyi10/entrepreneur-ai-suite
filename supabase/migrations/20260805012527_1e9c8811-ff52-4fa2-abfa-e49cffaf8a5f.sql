ALTER TABLE public.assets
  ADD COLUMN IF NOT EXISTS difficulty text NOT NULL DEFAULT 'Beginner',
  ADD COLUMN IF NOT EXISTS estimated_minutes integer NOT NULL DEFAULT 20,
  ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS download_url text,
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;

GRANT SELECT(difficulty, estimated_minutes, featured, download_url, sort_order) ON public.assets TO anon, authenticated;

CREATE INDEX IF NOT EXISTS assets_status_idx ON public.assets (status);
CREATE INDEX IF NOT EXISTS assets_featured_idx ON public.assets (featured);

INSERT INTO public.collections (slug, title, subtitle, summary, kind, estimated_time, sort_order)
VALUES (
  'business-foundations',
  'Collection 001 — Business Foundations',
  'The 25 frameworks every business is built on',
  'Twenty-five foundational frameworks, each paired with a worksheet, prompt pack, template and diagram so you can move from idea to operating business.',
  'Collection',
  '25 hours',
  0
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  summary = EXCLUDED.summary,
  kind = EXCLUDED.kind,
  estimated_time = EXCLUDED.estimated_time,
  sort_order = EXCLUDED.sort_order;

WITH n AS (SELECT generate_series(1, 25) AS i),
kinds AS (
  SELECT * FROM (VALUES
    ('F', 'Framework',  'Framework',  45, 0),
    ('W', 'Worksheet',  'Worksheet',  30, 1),
    ('P', 'Prompt',     'Prompt Pack',20, 2),
    ('T', 'Template',   'Template',   25, 3),
    ('D', 'Diagram',    'Diagram',    15, 4)
  ) AS t(prefix, asset_type, label, minutes, ord)
),
rows AS (
  SELECT
    k.prefix || '-' || lpad(n.i::text, 3, '0') AS id,
    'Business Foundations ' || k.label || ' ' || lpad(n.i::text, 3, '0') AS title,
    'Collection 001 · Module ' || n.i AS subtitle,
    k.asset_type AS type,
    k.minutes AS estimated_minutes,
    n.i AS module_no,
    k.ord AS kind_ord
  FROM n CROSS JOIN kinds k
)
INSERT INTO public.assets (
  id, title, subtitle, type, category, version, status, tags, summary,
  purpose, why_it_matters, when_to_use, steps, ai_prompt, example, mistakes,
  related, difficulty, estimated_minutes, featured, sort_order
)
SELECT
  r.id,
  r.title,
  r.subtitle,
  r.type,
  'Business Foundations',
  '0.1',
  'Draft',
  ARRAY['business-foundations', 'collection-001', lower(replace(r.type, ' ', '-'))],
  'Placeholder record for ' || r.title || '. Content is scheduled for a later publishing cycle.',
  '', '', '',
  '{}'::text[], '', '', '{}'::text[],
  CASE WHEN r.type = 'Framework'
    THEN ARRAY['W-' || lpad(r.module_no::text, 3, '0'), 'P-' || lpad(r.module_no::text, 3, '0'), 'T-' || lpad(r.module_no::text, 3, '0'), 'D-' || lpad(r.module_no::text, 3, '0')]
    ELSE ARRAY['F-' || lpad(r.module_no::text, 3, '0')]
  END,
  CASE WHEN r.module_no <= 9 THEN 'Beginner' WHEN r.module_no <= 18 THEN 'Intermediate' ELSE 'Advanced' END,
  r.estimated_minutes,
  false,
  r.module_no * 10 + r.kind_ord
FROM rows r
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.collection_assets (collection_slug, asset_id, position)
SELECT 'business-foundations', a.id, a.sort_order
FROM public.assets a
WHERE a.category = 'Business Foundations'
ON CONFLICT (collection_slug, asset_id) DO UPDATE SET position = EXCLUDED.position;