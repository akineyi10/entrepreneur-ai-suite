DROP POLICY IF EXISTS newsletter_public_insert ON public.newsletter_subscribers;
CREATE POLICY newsletter_public_insert ON public.newsletter_subscribers
FOR INSERT TO anon, authenticated
WITH CHECK (
  length(email) BETWEEN 3 AND 320
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(source) <= 100
  AND status = 'subscribed'
  AND (user_id IS NULL OR user_id = auth.uid())
);