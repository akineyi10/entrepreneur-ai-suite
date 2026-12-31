-- Fix Enterprise plan feature wording.
--
-- The plan with tier 'professional' is displayed under the name "Pro"
-- (subscription_plans.name = 'Pro'), but the Enterprise plan's first
-- feature still reads "Everything in Professional". Rename it to match
-- the displayed plan name. No prices, tiers, or other features change.
--
-- NOTE: migrations in this repo are applied manually in the Supabase
-- dashboard SQL editor for project bsfwzcrwonzrhrjqrsnq; pushing this
-- file to GitHub does not by itself change the live database.

UPDATE public.subscription_plans
SET features = array_replace(features, 'Everything in Professional', 'Everything in Pro')
WHERE tier = 'enterprise'
  AND 'Everything in Professional' = ANY (features);
