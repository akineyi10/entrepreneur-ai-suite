
-- 1. New workflow status mapping
UPDATE public.assets SET status = 'In Review' WHERE status = 'Coming Soon';

-- 2. New demo assets for Dashboard and Case Study collections
INSERT INTO public.assets (id, title, subtitle, type, category, version, status, tags, summary, purpose, why_it_matters, when_to_use, steps, ai_prompt, example, mistakes, related)
VALUES
('DB-001','Revenue Command Dashboard™','Track pipeline, cash, and delivery in one view','Dashboard','Growth','1.0','Published',
 ARRAY['dashboard','revenue','kpi'],
 'A single-screen operating dashboard that tracks pipeline, closed revenue, and delivery load week by week.',
 'Give owners one place to see whether the business is ahead or behind for the month.',
 'Founders often track revenue in three disconnected places, so problems surface a month late.',
 'Review every Monday morning before planning the week.',
 ARRAY['List the five numbers that decide your month.','Choose one source of truth per number.','Set a weekly target for each.','Review and annotate variance each Monday.'],
 'Act as a business analyst. Given my revenue model below, propose the five weekly KPIs I should track on a one-screen dashboard, with target ranges and warning thresholds. Model: [describe].',
 'A studio owner reduced month-end surprises by tracking proposals sent, proposals won, cash collected, delivery hours, and churn risk weekly.',
 ARRAY['Tracking vanity metrics with no decision attached.','Reviewing monthly instead of weekly.'],
 ARRAY['FW-001']),
('DB-002','Automation Health Dashboard™','Monitor every AI workflow you run','Dashboard','Automation','1.0','Draft',
 ARRAY['dashboard','automation','operations'],
 'A tracking board for every AI workflow in your business: owner, purpose, time saved, and last review date.',
 'Stop automations from silently degrading by giving each one an owner and a review cadence.',
 'Unreviewed automations quietly produce lower-quality output until someone notices downstream.',
 'Use once you run more than three recurring AI workflows.',
 ARRAY['Inventory every recurring AI workflow.','Assign an owner and a purpose sentence to each.','Record baseline time saved.','Set a monthly review date and log the outcome.'],
 'You are an operations lead. Help me build an inventory table for my AI workflows with columns for owner, purpose, inputs, quality standard, and review cadence. My workflows: [list].',
 'A five-person agency retired two automations and improved one after the first monthly review cycle.',
 ARRAY['Automating without an owner.','Never revisiting the prompt after launch.'],
 ARRAY['FW-001']),
('CS-001','Solo Consultant Scales to Retainers','Case study: proposal system and pricing rework','Case Study','Strategy','1.0','Published',
 ARRAY['case study','consulting','pricing'],
 'How a solo consultant replaced ad-hoc proposals with a repeatable system and moved to monthly retainers.',
 'Show the sequence of decisions behind a real-shaped transition from project work to recurring revenue.',
 'Frameworks land better when you can see them applied end to end.',
 'Read before starting the Grow Revenue business system.',
 ARRAY['Read the starting position and constraints.','Follow the three decisions made in order.','Map each decision back to the framework used.','Note which step applies to your own business.'],
 'Act as a business coach. Using this case study summary, help me identify which of the three decisions applies to my situation first, and what my equivalent next step is. My situation: [describe].',
 'Illustrative composite scenario built for teaching purposes, not a customer record.',
 ARRAY['Copying the outcome without the sequence.','Skipping the pricing rework step.'],
 ARRAY['FW-001']),
('CS-002','Small Team Automates Client Onboarding','Case study: from 6 hours to 40 minutes','Case Study','Automation','1.0','In Review',
 ARRAY['case study','automation','onboarding'],
 'How a four-person team rebuilt client onboarding around templates and two AI workflows.',
 'Demonstrate how documentation plus narrow automation compounds into saved hours.',
 'Most teams automate the wrong step first; this shows how the order was chosen.',
 'Read before designing your own onboarding automation.',
 ARRAY['Review the original six-hour process map.','See which two steps were automated and why.','Study the quality checks that were kept manual.','Adapt the sequence to your own onboarding.'],
 'You are a process designer. Given my onboarding steps below, tell me which two steps to automate first and which to keep manual, with reasoning. Steps: [list].',
 'Illustrative composite scenario built for teaching purposes, not a customer record.',
 ARRAY['Automating the client-facing kickoff call.','Removing the manual quality check.'],
 ARRAY['FW-001'])
ON CONFLICT (id) DO NOTHING;

-- 3. Version history
CREATE TABLE public.asset_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id text NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  version text NOT NULL,
  released_on date NOT NULL,
  change_summary text NOT NULL,
  author_label text NOT NULL DEFAULT 'AI Business Hub team',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (asset_id, version)
);
GRANT SELECT ON public.asset_versions TO anon, authenticated;
GRANT ALL ON public.asset_versions TO service_role;
ALTER TABLE public.asset_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Version history is public" ON public.asset_versions FOR SELECT TO anon, authenticated USING (true);

-- 4. Collections
CREATE TABLE public.collections (
  slug text PRIMARY KEY,
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  kind text NOT NULL DEFAULT 'Bundle',
  estimated_time text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.collections TO anon, authenticated;
GRANT ALL ON public.collections TO service_role;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Collections are public" ON public.collections FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.collection_assets (
  collection_slug text NOT NULL REFERENCES public.collections(slug) ON DELETE CASCADE,
  asset_id text NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  PRIMARY KEY (collection_slug, asset_id)
);
GRANT SELECT ON public.collection_assets TO anon, authenticated;
GRANT ALL ON public.collection_assets TO service_role;
ALTER TABLE public.collection_assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Collection contents are public" ON public.collection_assets FOR SELECT TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON public.collections
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Seed demo version history for every asset
INSERT INTO public.asset_versions (asset_id, version, released_on, change_summary)
SELECT id, '0.9', (created_at - interval '45 days')::date, 'Initial internal draft written and reviewed by the content team.' FROM public.assets
ON CONFLICT DO NOTHING;

INSERT INTO public.asset_versions (asset_id, version, released_on, change_summary)
SELECT id, '1.0', created_at::date, 'First published release with full instructions, AI prompt, and worked example.' FROM public.assets
ON CONFLICT DO NOTHING;

INSERT INTO public.asset_versions (asset_id, version, released_on, change_summary)
SELECT id, version, updated_at::date, 'Clarified steps, refreshed the AI prompt, and added common mistakes.'
FROM public.assets WHERE version <> '1.0'
ON CONFLICT DO NOTHING;

-- 6. Seed collections
INSERT INTO public.collections (slug, title, subtitle, summary, kind, estimated_time, sort_order) VALUES
('starter-system','AI Business Hub Starter System™','Volumes 1–3','The complete starting bundle: core frameworks, worksheets, and prompts to plan and launch with AI.','Product','6h',1),
('launch-kit','AI Business Launch Kit™','Everything for your first 30 days','A focused launch bundle covering offer design, positioning, and the first customer conversations.','Product','3h',2),
('prompt-library-v1','Prompt Library Volume 1','Core operating prompts','Every prompt asset in the vault, organised for daily business operations.','Bundle','2h',3)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.collection_assets (collection_slug, asset_id, position)
SELECT 'starter-system', id, row_number() OVER (ORDER BY id) FROM public.assets WHERE type IN ('Framework','Worksheet','Prompt')
ON CONFLICT DO NOTHING;

INSERT INTO public.collection_assets (collection_slug, asset_id, position)
SELECT 'launch-kit', id, row_number() OVER (ORDER BY id) FROM public.assets WHERE type IN ('Framework','Template') AND category IN ('Strategy','Marketing','Growth','Offer')
ON CONFLICT DO NOTHING;

INSERT INTO public.collection_assets (collection_slug, asset_id, position)
SELECT 'prompt-library-v1', id, row_number() OVER (ORDER BY id) FROM public.assets WHERE type = 'Prompt'
ON CONFLICT DO NOTHING;
