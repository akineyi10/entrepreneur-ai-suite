# AI Business Hub — CTO System Audit

**Date:** 2027-01-01 · **Prepared for:** Olatunde Akindunmade (owner) · **Scope:** aibusinesshubhq.com — architecture, integrations, data, credentials locations, customer communications, and an honest completeness verdict. Compiled from the live codebase (327 source files), the live database, Stripe, and features verified working in production between 2026-12-28 and 2027-01-01.

---

## 1. The verdict, up front

**The platform's core loop works end to end and is proven with real money:** a visitor can find the site, take the Free Kit, register, buy a product or membership through live Stripe, get access, learn in the Academy, build a business roadmap step by step, and get help from the AI Copilot in text — and, as of tonight, by voice. That loop is real, owned by you, and running on infrastructure you control.

**It is not "complete," and not every feature is wired without failure.** What remains is concentrated in four places: (1) content depth — Stage 1 lesson videos 2–6 and Stages 2–7 written lessons; (2) customer lifecycle — welcome emails 2–3 are not scheduled, and no real member subscription has been sold yet (the plumbing is proven, the market test hasn't happened); (3) a short list of owner decisions — refund policy wording, governing law, cancelling Lovable, the old-domain contact email; (4) engineering hygiene — no automated tests, a wrong-project `.env` committed in the repo, and deployment done by hand through the GitHub web editor, which has already corrupted a file once.

**Biggest structural risks, in order:** traffic (the product is ahead of its audience — ~1,300 Instagram followers and 19 YouTube subscribers against a plan needing 25,000–40,000 free-kit signups); the domain's auto-renew is OFF (aibusinesshubhq.com expires 2027-12-29); and key-person concentration — the system is documented in this file and Muse's working notes, but until tonight there was no single document a new CTO could pick up cold. This audit is that document.

---

## 2. Architecture at a glance

```
                        ┌─────────────────────────────────────────────┐
   Visitor / Member ───▶│  Cloudflare (DNS, CDN, Web Analytics)       │
                        │  aibusinesshubhq.com                        │
                        └──────────────┬──────────────────────────────┘
                                       │
                        ┌──────────────▼──────────────────────────────┐
                        │  Cloudflare Worker "ai-business-hub"        │
                        │  TanStack Start app (React + Nitro SSR)     │
                        │  • Public pages (home, store, pricing,      │
                        │    free-kit, library)                       │
                        │  • Member app (dashboard, Academy, Vault,   │
                        │    roadmap, Copilot, admin suite)           │
                        │  • Server functions (src/utils/*.functions) │
                        │  • Webhooks: /api/public/payments/webhook   │
                        │              /api/public/free-kit/webhook   │
                        └──┬──────────┬──────────┬──────────┬─────────┘
                           │          │          │          │
              ┌────────────▼──┐ ┌─────▼─────┐ ┌──▼───────┐ ┌▼───────────────┐
              │ Supabase      │ │ Stripe    │ │ Google   │ │ Resend         │
              │ (Postgres DB, │ │ (payments,│ │ Gemini   │ │ (transactional │
              │  Auth, RLS)   │ │ subscrip- │ │ text +   │ │  email from    │
              │               │ │ tions,    │ │ Live     │ │  info@aibh.com)│
              │               │ │ payouts)  │ │ voice)   │ │                │
              └───────────────┘ └───────────┘ └──────────┘ └────────────────┘

   Code: GitHub akineyi10/entrepreneur-ai-suite (main) ──▶ Cloudflare builds & deploys on push
   Voice: member's browser ──(single-use token minted by Worker)──▶ Google Live API directly
```

**How the main flows run**

- **Page request:** Cloudflare routes to the Worker, which server-renders the TanStack Start app. Data comes from Supabase (the browser also talks to Supabase directly with the member's own session, fenced by row-level security).
- **Purchase:** checkout is created by a server function (`payments.functions.ts`), payment happens on Stripe, and Stripe's webhook (`/api/public/payments/webhook?env=live`) writes the order, entitlements and subscription rows into Supabase with the service-role key. The app never touches card numbers.
- **Copilot (text):** the browser calls the `aiComplete` server function, which attaches the member's saved business data (profile, roadmap outputs) as ground truth and calls Google Gemini's API. Conversations are stored server-side in Supabase (since 2027-01-01), not in the browser.
- **Copilot (voice):** the browser asks the `createVoiceSession` server function, which checks the member's plan tier and monthly minutes in Supabase, then mints a single-use token from Google using the server-side API key. The browser then talks **directly** to Google's Live API over a WebSocket with that token — audio never passes through our servers. Minutes are metered back into Supabase.
- **Email:** the Worker sends through Resend (free-kit delivery, welcome email, commerce notifications). Account emails (signup confirm, password reset, magic link) go through Supabase Auth using templates kept in the repo (`src/lib/email-templates/`).

---

## 3. The stack

| Layer | Choice | Notes |
|---|---|---|
| Language | TypeScript throughout | One codebase, browser + server |
| Framework | TanStack Start (React, TanStack Router/Query) on Vite + Nitro | File-based routes in `src/routes/` |
| Hosting | Cloudflare Workers | Worker name `ai-business-hub`; account under akin.eyi@gmail.com |
| UI | Tailwind CSS + Radix UI components | `src/components/ui/` + feature folders |
| Database | Supabase — hosted Postgres | Project ref `bsfwzcrwonzrhrjqrsnq`, org "E10 LLC", us-east-1, free plan |
| Auth | Supabase Auth | Google sign-in (published), email, phone; owner-scoped row-level security |
| Payments | Stripe (live mode) | Account `acct_1UrzueE6L3NfU9T2`, E10 LLC; payouts to Bank of America ending 2697, manual, 2-day delay |
| AI — text | Google Gemini via its OpenAI-compatible endpoint | Model pinned to `gemini-3.5-flash-lite` (env `AI_MODEL`) |
| AI — voice | Google Gemini Live API (`gemini-live-1`) | Ephemeral tokens; voice "Kore"; 300 min/mo cap on Pro/Enterprise |
| Email | Resend | Domain verified (DKIM/SPF/MX); sends from info@aibusinesshubhq.com |
| Analytics | Cloudflare Web Analytics | Beacon in the root route, production only |
| Source control / CI | GitHub → Cloudflare build on push to `main` | Build is `vite build` only — see landmines |
| Legacy scaffolding | Drizzle ORM files, a Lovable MCP integration, AI Defense section | Present in the repo; Drizzle is not used by the app at runtime; Lovable was exited 2026-12-28 |

There is **no separate backend server** to maintain: the "backend" is the Worker's server functions + Supabase. That is a strength (little to operate) and a concentration risk (Cloudflare + Supabase are both single points of failure).

---

## 4. Codebase map (the index that didn't exist until now)

327 TypeScript/TSX files, ~2.5 MB of source. Local working copy: `~/workspace/aibusinesshub-cf` (can drift from GitHub — always diff before editing; GitHub `main` is the truth).

**Routes (`src/routes/`)** — file-based; `_authenticated/` requires sign-in.
- Public: `index` (home), `pricing`, `products` + `store.$slug` (storefront), `library.*` (public asset pages), `free-kit`, `newsletter`, `about`, `contact`, `terms`, `privacy`, `login/register/forgot-password/reset-password`, `checkout.return/cancelled`, `business-systems`, `ai-defense` (legacy), `vision-worksheet`, `prompt-pack`.
- Member: `dashboard`, `copilot`, `roadmap.*` (index + per-milestone + setup), `my-business`, `academy.*` (paths, courses, learn, dashboard), `collections.*`, `cart`, `checkout`, `billing`, `downloads`, `licenses`, `achievements`, `goals`, `journey`, `idea-validator`, `help`, `subscription`.
- Admin: a full suite under `admin.*` (users, products, commerce, assets, academy content, analytics, promotions, entitlements, flags, health, audit, launch, publishing, releases, notifications, import). **Exists and renders; not yet audited end-to-end by me — treat admin as "present, partially verified."**
- API: `api/public/payments/webhook.ts` (Stripe), `api/public/free-kit/webhook.ts`.

**Server functions (`src/utils/*.functions.ts`)** — the API layer; all run in the Worker behind Supabase auth middleware (`requireSupabaseAuth`).
- `ai.functions.ts` — `aiComplete`: the text Copilot. **Hard cap: any message over 12,000 characters is rejected.**
- `voice.functions.ts` — `createVoiceSession`: tier gate (Pro/Enterprise), monthly-minute check, mints the Google Live ephemeral token.
- `payments.functions.ts` (7 functions) — checkout sessions, subscription management.
- `commerce.functions.ts`, `downloads.functions.ts` (4), `validator.functions.ts` — store/orders, licensed downloads, Idea Validator scoring.

**Libraries (`src/lib/`)**
- `lib/ai/` — `provider.ts` (model calls + Copilot system prompt + ground-truth rules), `use-copilot-context.ts` (builds the member's business context incl. saved outputs), `conversations.ts` (server-side conversation storage), `live-client.ts` (voice WebSocket client), `search.ts`, `recommendations.ts`, `settings.ts`, `types.ts`.
- `lib/activation/` — `catalog.ts` (the Builder Path: goals, milestones, step→asset links, industries) and `use-activation.ts` (profiles, roadmaps, outputs hooks).
- `lib/commerce/` — `payments.ts`, `stripe-helpers.server.ts`, `notifications.server.ts`; plus `lib/stripe.ts` / `stripe.server.ts`.
- `lib/email/resend.server.ts` + `lib/email-templates/` (auth email designs).
- `integrations/supabase/` — `client.ts`, `client.server.ts`, `auth-middleware.ts`, generated `types.ts`.
- `integrations/lovable/` + `lib/mcp/` — legacy Lovable/MCP leftovers; inert but still in the tree.

**Content as code:** the Builder Path catalog, plan features, and marketing copy live in TypeScript data files (`src/lib/activation/catalog.ts`, `src/data/`); the sellable content itself (148 published vault assets, products, prices) lives in the database.

---

## 5. The database — where it is and what's in it

**Where:** Supabase-hosted Postgres, project `ai-business-hub` (ref `bsfwzcrwonzrhrjqrsnq`), org "E10 LLC", region us-east-1, **free plan** (no point-in-time recovery; daily backups are a paid-tier feature — a real gap for a business system). Dashboard sign-in is "Continue with GitHub" (akineyi10).

**What's in it (by domain):**
- **Identity & access:** Supabase `auth.users`; `subscriptions` (plan tier, Stripe IDs, status, period); product entitlements/licenses (order Y0XM6NRCH51B's license lives here).
- **Commerce:** `products` (17 rows, 11 active), `assets` (**148 Published** as of tonight — this corrects the 123 figure I carried from Dec 29; the vault grew through the library fills), orders/payments written by the Stripe webhook.
- **Activation (the Builder Path):** `business_profiles`, `business_assessments`, `roadmaps`, `roadmap_milestones`, `business_outputs`. ⚠️ These five tables were **missing from the live database until 2026-12-31** (never migrated off Lovable) — the roadmap was broken for every user while the rest of the site looked fine. They now exist with owner-scoped RLS; the migration file is committed (`supabase/migrations/20270101090000_…`).
- **Copilot:** `copilot_conversations` (server-side chat history, since 2027-01-01) and `voice_usage` (per-call minute metering) — migration `20270101190000_…`.
- **Marketing:** `newsletter_subscribers` (free-kit signups).

**Security posture:** every member table above uses row-level security keyed to `auth.uid() = user_id`; the browser only ever holds the public (anon/publishable) key; privileged writes (webhook fulfilment) use the service-role key inside the Worker only. Schema history: ~29 Lovable-era migrations in `supabase/migrations/` plus the two 2027-01-01 files. **Process gap:** database changes are still applied by hand in the SQL editor first and committed as migration files after — the two newest tables followed that order; keep it, but the file should land the same day.

---

## 6. External services — what is critical

| Service | Role | If it dies | Criticality |
|---|---|---|---|
| **Cloudflare** | Hosting (Worker), DNS, domain registrar, build/deploy, analytics | Site is down, domain unresolvable | **Critical — single point** |
| **Supabase** | Database, auth, member data | Nobody can sign in; all member data unreachable | **Critical — single point** |
| **Stripe** | Payments, subscriptions, payouts | No sales; existing members keep access until period end | **Critical for revenue** |
| **Google (Gemini)** | Copilot text + voice, Google sign-in | Copilot dead; email/password sign-in still works | **High** |
| **GitHub** | Source of truth + deploy trigger | No deploys; site keeps running | **High** |
| **Resend** | Transactional email | Free-kit delivery + welcome emails stop | **Medium** |
| **Lovable** | None — exited 2026-12-28 | Nothing (still billing until cancelled) | **Cancel it** |
| **Squarespace** | Legacy domain aibusinesshubcom.com (redirects) | Old links stop redirecting (expires 2027-07-31) | **Low — decision pending** |

Two operational notes: the Stripe connection Muse uses expires roughly every 14 days and needs a quick re-sign-in; and the GitHub API token Muse was given returns 401, so all code changes currently go through the GitHub **web editor** — slower, and it corrupted a file once (caught by a raw-file diff, my standing practice now).

---

## 7. Where the credentials live (locations only — never values)

No secret values are written in this document, in the repo's docs, or in Muse's memory. Here is where each class of credential actually lives and how a successor CTO gets in:

- **Application secrets** (Gemini API key, Stripe secret + webhook secret, Supabase service-role key, Resend API key, `AI_MODEL`): **Cloudflare** — set as Worker/build environment variables on the `ai-business-hub` project. Code reads them via `process.env` (names visible in `src/lib/email/resend.server.ts`, `src/utils/ai.functions.ts`, the webhook). Production values come from Cloudflare, **not** from the repo.
- **Public keys** (Supabase URL + publishable key, analytics token): in the repo's `.env` — safe to be public by design.
- **⚠️ Trap:** the `.env` **committed on GitHub main still points at the OLD, unreachable Lovable Supabase project** (`qczpnkctryzvzenygntu`). Production works only because Cloudflare's variables override it. Anyone who deploys from the repo alone will point the app at a dead database. Fixing it is a one-line change awaiting your say-so.
- **Dashboard access:** Cloudflare and Stripe sign in with Google (akin.eyi@gmail.com); Supabase with GitHub (akineyi10); GitHub's own password is in your Secure Vault. Muse's browser holds working sessions for all of them.
- **GitHub fine-grained PAT** ("Muse — AI Business Hub", only this repo, Contents read/write): **expires 2027-03-31**; currently returns 401 on the API route, so it is not load-bearing today.
- **Your website logins** (aibusinesshubhq.com, Cloudflare, Stripe, Supabase, LinkedIn, Dice, eBay, Forex.com, etc.): stored in Muse's Secure Vault — I use them through the browser and never see the passwords.
- **Money access:** Stripe payouts go to your Bank of America account (ending 2697); only you operate payouts. Muse's Stripe connection is read-mostly and its refund action is broken — refunds are done in the Stripe dashboard.

---

## 8. How the system talks to customers

- **Transactional email (Resend, from info@aibusinesshubhq.com):** free-kit delivery (automatic, verified end-to-end), the first welcome email, order/commerce notifications. **Welcome emails 2–3 are written into the plan but not scheduled — the sequence stops after day one.**
- **Account email (Supabase Auth):** signup confirmation, password recovery, magic link, email change — templates are designed in the repo (`src/lib/email-templates/`). Supabase's built-in sending is rate-limited (~100/hour) — fine now, a ceiling at scale.
- **Stripe's own emails:** payment receipts and failed-payment notices come from Stripe, not from us.
- **In-product:** the Copilot (text + voice) is the main ongoing "conversation" with members; the dashboard is built around a next-action prompt. There is **no** marketing email platform, SMS, push, or in-app announcement system wired today, and the public contact address still shows the **old domain** (info@aibusinesshubcom.com) in places — an owner decision pending.
- **Audiences (outside the platform):** Instagram @aibusinesshubhq / @eyi1010, Facebook (Eyi Eyi), YouTube dailyhub, LinkedIn — all manual, all posts approved by you one by one. Nothing auto-posts.

---

## 9. What must not be broken (landmines for any future builder)

1. **`keep_vars: true` + the wrangler block in `vite.config.ts`.** Removing it once wiped the Worker's dashboard-set variables on deploy and broke checkout. The deploy config lives in Cloudflare's GitHub build; do not deploy the Worker directly from a local checkout (it defaults to the wrong worker name).
2. **The build is `vite build` only — TypeScript errors do NOT fail a deploy.** Run `npx tsc --noEmit` yourself on every touched file before calling anything "deployed."
3. **Plan tier slug `professional` = Pro ($49).** It is wired to Stripe price IDs (`price_1UsCBaE6L3NfU9T2NBgbh13V`); renaming the slug breaks subscription checks, including the voice gate.
4. **The Copilot's 12,000-character message cap** (`src/utils/ai.functions.ts` validator). Anything added to the Copilot's context must be budgeted against it — the saved-outputs context is already trimmed (last 8 outputs, 7,500 chars) for this reason.
5. **Stripe webhook** `we_1UsCFTE6L3NfU9T2cz2aDl1p` at `/api/public/payments/webhook?env=live` — fulfilment depends on the `env=live` routing and the service-role key.
6. **Row-level security policies** on member tables. The five activation tables and the two Copilot tables were hand-built with owner-scoped policies; any new table needs the same, or member data leaks across accounts.
7. **Voice token flow:** mint at `POST v1beta/auth_tokens` (plain token, no baked-in setup), browser connects to `wss://…v1beta…BidiGenerateContentConstrained?access_token=…`, and **Live replies are binary frames** — the client must decode them (`binaryType = "arraybuffer"`). Changing any leg of this re-breaks voice; it took an evening to prove.
8. **GitHub web-editor edits:** verify the raw file after every edit — the editor has mangled code once (`const` → `cons`, which took /copilot down while the build stayed green). Local copies drift from GitHub main; fetch and diff first.
9. **Domain:** aibusinesshubhq.com **auto-renew is OFF**, expires 2027-12-29. Put a renewal reminder on the calendar well before.
10. **No income promises** in any customer-facing copy — a product rule, not just a legal one.

---

## 10. Feature-by-feature status (verified, not assumed)

| Feature | Status | Evidence / note |
|---|---|---|
| Homepage, pricing, store (11 products) | ✅ Working | Live; hero stats corrected 2026-12-31 |
| Free Kit funnel | ✅ Working end-to-end | Signup → DB row → delivery email → PDF, verified |
| Registration / sign-in (Google, email, phone) | ✅ Working | Google OAuth published |
| Product purchase ($39–$1,599 items) | ✅ Working | Real $39 live purchase 2026-12-31, license delivered |
| Membership subscriptions ($19/$49/$249) | ⚠️ Plumbing proven, market unproven | Checkout + webhook + tier checks work; **zero real member subscriptions exist** — the only Pro row is your owner test comp (database-only, no Stripe subscription, confirmed in Stripe tonight: 0 subscriptions, 1 charge ever) |
| Academy / Builder Path | ⚠️ Partial content | 7 stages framed; Stage 1 fully written, Stages 2–7 overviews only |
| Lesson videos | ⚠️ 1 of 6 | Lesson 1 live (3:00); Lessons 2–6 queued behind the video-generation limit, retry scheduled 2027-01-02 |
| Master Asset Vault | ✅ Working | 148 published assets, 13 categories |
| Business Systems (3 systems, 16 steps) | ✅ Working | All steps content-filled 2026-12-30 |
| Roadmap / Business Setup | ✅ Working | Broken for all users until 2026-12-31 (missing tables); full 8-milestone walkthrough completed and verified 2027-01-01 |
| Idea Validator | ✅ Working | Live test scored 74/100; runs are not yet saved to the member account |
| Copilot — text | ✅ Working | Server-side history, ground-truth from saved outputs (drift fixed 2027-01-01) |
| Copilot — voice calls | ✅ Working (new tonight) | Connects live, greets with the member's business context, meters minutes, saves to History. Guided milestone mode shares the client; a full spoken two-way test with a real microphone is still to be done by you |
| Copilot — guided step mode | ⚠️ Built, lightly verified | UI live on milestone pages; full guided completion not yet run end-to-end |
| Admin suite | ⚠️ Present, not fully audited | ~25 admin routes render; deep flows (import, publishing, releases) unverified |
| Welcome email sequence | ❌ Incomplete | Email 1 sends; 2–3 not scheduled |
| Refunds | ⚠️ Manual | Dashboard only; the connector path is broken |
| Automated tests | ❌ None | Zero test files in the repo — regressions are caught by manual verification (tonight's voice saga is the cost of that) |
| Backups / DR | ❌ Thin | Supabase free plan: no point-in-time recovery. No export routine exists |
| AI Defense section | ⚠️ Legacy | Demoted in nav planning; still routed. Dead weight in the estate |

---

## 11. What remains — prioritized

**Decisions only you can make:** (1) turn domain auto-renew ON or calendar the 2027-12-29 expiry; (2) refund-policy wording + governing law in the Terms (the live draft says 14 days — unconfirmed); (3) cancel Lovable; (4) fix the committed `.env` to the live project (one line); (5) replace the old-domain contact email; (6) read the Google Workspace/Squarespace billing so the legacy domain's costs are known.

**Build/finish:** welcome emails 2–3 scheduling; Stage 1 lesson videos 2–6 (in the queue for 2027-01-02); Stages 2–7 written lessons; save Idea Validator runs to accounts; the 8 authored vault assets are mid-load tonight (5 of 8 IDs collided with existing assets and are being renumbered — nothing was overwritten); guided voice mode full test; the creative generator (briefed, not approved).

**Hardening, when revenue justifies it:** Supabase paid plan (backups/PITR), a small automated smoke-test suite on the money path (signup → checkout → webhook → access), an error-alerting hook on the Worker, and a real GitHub API path so deploys stop depending on the web editor.

**The honest bottom line:** as a *system*, AI Business Hub is complete enough to sell and serve members today — the loop from first click to paid access to guided business-building works and has been walked end-to-end as a customer. As a *business*, it is at the starting line: content depth, the email lifecycle, and above all traffic are what stand between this estate and the 2027 goal — not more features.

---

## 12. Documentation state (answering directly)

- **Comprehensive README for a new CTO/agent?** Did not exist before this audit. The repo's `README.md` is a homepage design brief; `roadmap.md` is a product checklist; `AGENTS.md` carries Lovable's history warning plus three working rules I added (repo drift, tsc-before-deploy, the 12k cap). **This audit is the first full system document.** Recommendation: commit it into the repo as `ARCHITECTURE.md` so it lives with the code.
- **Indexed codebase map?** Section 4 of this document is the first one. The codebase itself is conventionally organised (routes / server functions / lib domains), so a new engineer can navigate from that map.
- **Where is everything else written down?** Muse's working memory (`~/memory/topics/aibusinesshub*.md`) holds the operational history — build log, Stripe map, post log — and `~/workspace/your_files/` holds the plans, price map, SQL fills and scripts referenced above.
