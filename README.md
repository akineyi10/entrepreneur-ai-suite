# AI Business Hub

**Build your business start to finish — with systems, not guesswork.**

AI Business Hub (aibusinesshubhq.com) is a membership platform that guides a member through building a real business end to end: a 7-stage Builder Path with written lessons, an AI Copilot (text and voice) grounded in the member's own saved business data, a guided roadmap that turns answers into saved business outputs, a Master Asset Vault of templates, prompts and frameworks, an Academy, and a store of digital business systems.

- Production: https://aibusinesshubhq.com
- Owner: E10 LLC
- System audit & architecture: [ARCHITECTURE.md](./ARCHITECTURE.md)
- Indexed codebase map: [CODEBASE_MAP.md](./CODEBASE_MAP.md)

---

## What is live

| Area | State |
|---|---|
| Marketing site + Free Kit funnel (`/free-kit`, PDF + email delivery) | Live |
| Auth (email, Google, phone) via Supabase | Live |
| Builder Path — 7 stages, Stage 1 fully written (6 lessons, Lesson 1 video) | Live |
| Guided roadmap (Business Setup → 8 milestones → saved outputs, journey diagram, completion panel with downloadable business plan) | Live |
| AI Copilot — text (Gemini), grounded in the member's saved outputs | Live |
| AI Copilot — voice calls + guided step mode (Gemini Live, Pro/Enterprise, 300 min/month fair use) | Live |
| Master Asset Vault (155 published assets, 13 categories) | Live |
| Store (11 active products) + Stripe checkout (live mode) | Live |
| Memberships — Free / Starter $19 / Pro $49 / Enterprise $249 per month | Live |
| Transactional email via Resend (info@aibusinesshubhq.com) | Live |

Known gaps (honest list): Lesson videos 2–6 and Stages 2–7 written lessons are in production; welcome emails 2–3 are not yet scheduled; there are no automated tests yet. See ARCHITECTURE.md §10 for the full assessment.

## Stack

- **App:** TypeScript, TanStack Start (React, TanStack Router + Query), Vite + Nitro SSR, Tailwind CSS, Radix UI
- **Hosting:** Cloudflare Workers (this repo deploys to Cloudflare on push to `main`)
- **Database & auth:** Supabase (Postgres + Auth, row-level security on every member table)
- **Payments:** Stripe (live mode; subscriptions + one-time products; webhook-driven entitlements)
- **AI:** Google Gemini — text via the OpenAI-compatible endpoint, voice via Gemini Live
- **Email:** Resend (transactional) + Supabase Auth emails
- **Analytics:** Cloudflare Web Analytics

There is no separate backend server: request handling is TanStack server functions inside the Worker plus Supabase. See CODEBASE_MAP.md for where everything lives.

## Repository layout

```
src/
  routes/            File-based routes: public, _authenticated (member), admin, api
  utils/             Server functions (AI, voice, payments, downloads, commerce, validator)
  lib/               ai/ (Copilot, voice client), activation/ (roadmap engine),
                     commerce/, email/, stripe clients, supabase helpers
  data/              Seed catalogues (assets, systems, plans) mirrored in the database
  components/        UI components (incl. components/ai for Copilot + VoiceCall)
  integrations/      Supabase clients + auth middleware
supabase/migrations/ Database migrations (source of truth for schema changes)
public/              Static files (Free Kit PDF, homepage video, posters)
ARCHITECTURE.md      Full system audit: architecture, services, credentials map, landmines
CODEBASE_MAP.md      Indexed map of every route, function and module
```

## Configuration & secrets

**Public values** (Supabase URL + publishable key, analytics token) are in `.env` — they ship in the browser bundle by design and are protected by row-level security.

**Secrets never enter this repo.** They live as Cloudflare Worker/build environment variables:

| Variable | Used for |
|---|---|
| `GEMINI_API_KEY` | Copilot text + voice (Google Generative Language API) |
| `AI_MODEL` | Copilot model override (production: `gemini-3.5-flash-lite`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side writes in the Stripe webhook (bypasses RLS — guard it) |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | Stripe API + webhook signature verification |
| `RESEND_API_KEY` | Transactional email |

`.gitignore` blocks local env variants (`.env.local`, `.env.*.local`, `.dev.vars*`) from being committed.

## Local development

```bash
npm install
npm run dev        # Vite dev server
npm run build      # production build (vite build)
npx tsc --noEmit   # type-check — the build does NOT fail on type errors, run this
```

Database changes: write a migration under `supabase/migrations/` and apply it in the Supabase SQL editor (project `bsfwzcrwonzrhrjqrsnq`). Never edit the generated types file by hand.

## Deployment

Push to `main` → Cloudflare builds and deploys the Worker. Before pushing:

1. `npx tsc --noEmit` — clean for the files you touched.
2. If you edited through the GitHub web editor, re-read the raw file afterwards and diff it against your source. The editor has corrupted a file before.
3. After deploy, verify the change on the live site as a visitor/member — a green build is not proof.

**Do not remove** the `keep_vars` / vars / observability block in `vite.config.ts` — production configuration depends on it.

## Pricing (canonical)

Free $0 · Starter $19/mo · Pro $49/mo (internal slug `professional` — do not rename; Stripe price IDs reference it) · Enterprise $249/mo. Store products and prices are data in Supabase (`products`, `subscription_plans`), mirrored in `src/data/`.

## Support

Members: in-app Help page and the Copilot. Owner operations (refunds, payouts) run through the Stripe dashboard — see ARCHITECTURE.md §8–§9 for the full operations and credentials map.

---

*Earlier versions of this README held the homepage design brief; that text is preserved in git history.*
