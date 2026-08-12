ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS promotion_code text,
  ADD COLUMN IF NOT EXISTS discount_cents integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_percent numeric,
  ADD COLUMN IF NOT EXISTS subtotal_cents integer;

CREATE INDEX IF NOT EXISTS orders_promotion_code_idx ON public.orders (promotion_code) WHERE promotion_code IS NOT NULL;