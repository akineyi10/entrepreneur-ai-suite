
CREATE TABLE public.products (
  slug text PRIMARY KEY,
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  overview text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'System',
  version text NOT NULL DEFAULT '1.0',
  access_type text NOT NULL DEFAULT 'Premium',
  price_label text NOT NULL DEFAULT '',
  cover_accent text NOT NULL DEFAULT 'primary',
  highlights text[] NOT NULL DEFAULT '{}',
  faqs jsonb NOT NULL DEFAULT '[]'::jsonb,
  collection_slug text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Products are publicly readable" ON public.products FOR SELECT USING (true);

CREATE TABLE public.product_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_slug text NOT NULL REFERENCES public.products(slug) ON DELETE CASCADE,
  asset_id text NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  UNIQUE (product_slug, asset_id)
);
GRANT SELECT ON public.product_assets TO anon, authenticated;
GRANT ALL ON public.product_assets TO service_role;
ALTER TABLE public.product_assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Product assets are publicly readable" ON public.product_assets FOR SELECT USING (true);

CREATE TABLE public.product_releases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_slug text NOT NULL REFERENCES public.products(slug) ON DELETE CASCADE,
  version text NOT NULL,
  released_on date NOT NULL DEFAULT current_date,
  notes text NOT NULL DEFAULT '',
  UNIQUE (product_slug, version)
);
GRANT SELECT ON public.product_releases TO anon, authenticated;
GRANT ALL ON public.product_releases TO service_role;
ALTER TABLE public.product_releases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Product releases are publicly readable" ON public.product_releases FOR SELECT USING (true);

CREATE TABLE public.entitlements (
  user_id uuid NOT NULL,
  product_slug text NOT NULL REFERENCES public.products(slug) ON DELETE CASCADE,
  source text NOT NULL DEFAULT 'demo',
  status text NOT NULL DEFAULT 'active',
  acquired_version text NOT NULL DEFAULT '1.0',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_slug)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.entitlements TO authenticated;
GRANT ALL ON public.entitlements TO service_role;
ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members manage their own entitlements" ON public.entitlements FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  product_slug text NOT NULL REFERENCES public.products(slug) ON DELETE CASCADE,
  order_ref text NOT NULL,
  amount_label text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'paid',
  provider text NOT NULL DEFAULT 'demo',
  license_key text NOT NULL DEFAULT '',
  invoice_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members manage their own orders" ON public.orders FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.downloads (
  user_id uuid NOT NULL,
  asset_id text NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  product_slug text REFERENCES public.products(slug) ON DELETE SET NULL,
  version text NOT NULL DEFAULT '1.0',
  downloaded_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, asset_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.downloads TO authenticated;
GRANT ALL ON public.downloads TO service_role;
ALTER TABLE public.downloads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members manage their own downloads" ON public.downloads FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_entitlements_updated_at BEFORE UPDATE ON public.entitlements
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.products (slug, title, subtitle, summary, overview, category, version, access_type, price_label, cover_accent, highlights, faqs, collection_slug, sort_order) VALUES
('starter-system','AI Business Hub Starter System™','Three volumes. One complete operating system.','Strategy, prompts, and growth systems in one package with lifetime Version 1.x updates.','The Starter System bundles the core frameworks, the full prompt library, and the growth worksheets into a sequenced path from positioning to launch to repeatable execution.','System','1.4','Premium','$149','primary',
 ARRAY['3 volumes: Foundation, Prompts, Growth','100 structured AI prompts','25 worksheets and 10 frameworks','Lifetime Version 1.x updates'],
 '[{"q":"Do I need AI experience?","a":"No. Every framework includes plain-language instructions and a companion prompt you can paste into any assistant."},{"q":"How are updates delivered?","a":"New versions appear in My Library with an Updates Available badge. Version 1.x updates are included."},{"q":"Can I use this with my team?","a":"Yes. A single licence covers you and your internal team for one business."}]'::jsonb,
 'starter-system',1),
('launch-kit','AI Business Launch Kit™','Go from idea to launched offer.','A focused launch path: validate the offer, build the assets, and ship the first campaign.','The Launch Kit sequences the validation frameworks, offer worksheets, and launch templates you need to take one idea to market without inventing the process yourself.','System','1.2','Premium','$79','sky',
 ARRAY['Validation and offer frameworks','Launch checklists and templates','Campaign worksheets','Lifetime Version 1.x updates'],
 '[{"q":"How long does the kit take?","a":"Most founders work through it in about three focused hours, then execute over two weeks."},{"q":"Is this included in the Starter System?","a":"The Starter System covers the same launch path plus the full prompt and growth volumes."}]'::jsonb,
 'launch-kit',2),
('framework-library','Framework Library™','Every core framework in one place.','Ten production-ready business frameworks with steps, examples, and companion prompts.','The Framework Library is the reference layer of the Hub: structured thinking tools for positioning, offers, pricing, operations, and growth.','Library','1.3','Premium','$59','primary',
 ARRAY['10 complete frameworks','Step-by-step instructions','Worked examples','Companion AI prompt per framework'],
 '[{"q":"Are frameworks updated?","a":"Yes. Each framework carries its own version and change history inside the vault."}]'::jsonb,
 NULL,3),
('prompt-library','Prompt Library™','Structured prompts that produce usable output.','A growing library of prompt sets across strategy, marketing, content, and operations.','Prompts are written as reusable templates with clear inputs, so the output is consistent instead of accidental.','Library','1.5','Free','Free','sky',
 ARRAY['Prompt sets by business function','Reusable input templates','Copy-to-clipboard ready','Free forever'],
 '[{"q":"Which AI tools work?","a":"Any general assistant. The prompts are model-agnostic."},{"q":"Is it really free?","a":"Yes. Create an account and it lands in My Library instantly."}]'::jsonb,
 'prompt-library-v1',4),
('worksheet-library','Worksheet Library™','Do the work, not just the reading.','Guided worksheets that turn each framework into a completed decision.','Worksheets are the execution layer: fill-in prompts, decision tables, and checkpoints that leave you with an answer rather than notes.','Library','1.2','Premium','$49','success',
 ARRAY['Guided fill-in worksheets','Decision checkpoints','Pairs with every framework','Lifetime Version 1.x updates'],
 '[{"q":"Can I print them?","a":"Yes. Every worksheet is designed to work on screen or on paper."}]'::jsonb,
 NULL,5),
('template-library','Template Library™','Ready-to-use business documents.','Templates for plans, offers, campaigns, and operating documents.','Skip the blank page. Each template is pre-structured for a specific business document and includes guidance on what belongs in each section.','Library','1.1','Premium','$39','primary',
 ARRAY['Business and offer templates','Campaign and content templates','Operating document templates','Lifetime Version 1.x updates'],
 '[{"q":"What format are templates in?","a":"They are structured documents you can copy into your own tools."}]'::jsonb,
 NULL,6),
('quickstart-kit','AI Business QuickStart Kit™','Your free starting point.','A free starter pack: one framework, one worksheet, and a starter prompt set.','The QuickStart Kit is the fastest way to see how the Hub works. Join the community list and it is added to your library immediately.','Starter Kit','1.0','Free','Free','success',
 ARRAY['1 core framework','1 guided worksheet','Starter prompt set','No payment required'],
 '[{"q":"What does it cost?","a":"Nothing. It is free with your email and a Hub account."},{"q":"What happens after I claim it?","a":"The kit appears in My Library and its assets unlock in the Download Center."}]'::jsonb,
 NULL,7);

INSERT INTO public.product_assets (product_slug, asset_id, position)
SELECT 'starter-system', ca.asset_id, ca.position FROM public.collection_assets ca WHERE ca.collection_slug = 'starter-system'
ON CONFLICT DO NOTHING;
INSERT INTO public.product_assets (product_slug, asset_id, position)
SELECT 'launch-kit', ca.asset_id, ca.position FROM public.collection_assets ca WHERE ca.collection_slug = 'launch-kit'
ON CONFLICT DO NOTHING;
INSERT INTO public.product_assets (product_slug, asset_id, position)
SELECT 'prompt-library', ca.asset_id, ca.position FROM public.collection_assets ca WHERE ca.collection_slug = 'prompt-library-v1'
ON CONFLICT DO NOTHING;
INSERT INTO public.product_assets (product_slug, asset_id, position)
SELECT 'framework-library', a.id, row_number() OVER (ORDER BY a.id) FROM public.assets a WHERE a.type = 'Framework'
ON CONFLICT DO NOTHING;
INSERT INTO public.product_assets (product_slug, asset_id, position)
SELECT 'worksheet-library', a.id, row_number() OVER (ORDER BY a.id) FROM public.assets a WHERE a.type = 'Worksheet'
ON CONFLICT DO NOTHING;
INSERT INTO public.product_assets (product_slug, asset_id, position)
SELECT 'template-library', a.id, row_number() OVER (ORDER BY a.id) FROM public.assets a WHERE a.type = 'Template'
ON CONFLICT DO NOTHING;
INSERT INTO public.product_assets (product_slug, asset_id, position) VALUES
('quickstart-kit','FW-001',1),('quickstart-kit','WS-001',2),('quickstart-kit','PR-001',3)
ON CONFLICT DO NOTHING;

INSERT INTO public.product_releases (product_slug, version, released_on, notes) VALUES
('starter-system','1.4','2026-06-18','Added dashboard assets and refreshed the growth volume worksheets.'),
('starter-system','1.3','2026-04-02','New positioning framework and expanded prompt patterns.'),
('starter-system','1.0','2026-01-15','Initial release across three volumes.'),
('launch-kit','1.2','2026-05-20','Added launch checklist template and campaign worksheet.'),
('launch-kit','1.0','2026-02-10','Initial release.'),
('framework-library','1.3','2026-06-01','Two frameworks rewritten with new worked examples.'),
('framework-library','1.0','2026-01-20','Initial release with ten frameworks.'),
('prompt-library','1.5','2026-07-05','New operations and automation prompt sets.'),
('prompt-library','1.0','2026-01-20','Initial prompt library release.'),
('worksheet-library','1.2','2026-05-08','Clearer decision checkpoints across all worksheets.'),
('worksheet-library','1.0','2026-02-01','Initial release.'),
('template-library','1.1','2026-04-22','Added campaign and operating document templates.'),
('template-library','1.0','2026-02-01','Initial release.'),
('quickstart-kit','1.0','2026-03-01','First public QuickStart Kit.')
ON CONFLICT DO NOTHING;
