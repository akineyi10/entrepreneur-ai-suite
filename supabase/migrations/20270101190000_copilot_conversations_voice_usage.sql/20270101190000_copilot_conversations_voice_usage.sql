-- Server-side Copilot history + voice metering (voice Copilot build, 2027-01-01).
-- copilot_conversations replaces browser-localStorage conversation storage:
-- one canonical copy per member, so the history a member sees is exactly
-- what was said (the Jan 1 walkthrough found a stored reply that differed
-- from the live one). voice_usage meters live-call minutes for the
-- Pro/Enterprise fair-use cap (300 minutes/month).
-- RLS scopes every row to its owner (auth.uid() = user_id).

CREATE TABLE public.copilot_conversations (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'New conversation',
  messages jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX copilot_conversations_user_idx ON public.copilot_conversations (user_id, updated_at DESC);

ALTER TABLE public.copilot_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "copilot_conversations_own" ON public.copilot_conversations FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.copilot_conversations TO authenticated;

CREATE TRIGGER copilot_conversations_set_updated_at BEFORE UPDATE ON public.copilot_conversations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.voice_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seconds integer NOT NULL DEFAULT 0,
  started_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX voice_usage_user_idx ON public.voice_usage (user_id, started_at DESC);

ALTER TABLE public.voice_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "voice_usage_own" ON public.voice_usage FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.voice_usage TO authenticated;
