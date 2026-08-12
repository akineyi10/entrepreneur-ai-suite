# System Health Report — AI Business Hub

I audited the codebase, database, and every public page in a headless browser.

## What is healthy

- Typecheck passes with no errors; no database security-linter findings.
- All 18 public routes return 200 with no console errors; protected routes correctly redirect to login.
- Catalogue data is solid: 2,293 assets (2,273 published, all public) across 20 categories, with full body content (steps, prompts, examples) on every record — no thin rows.
- Contact form, newsletter, sitemap, collections (20) and business systems (3) all render and are backed by real tables.
- Stripe go-live checks are all green, live and sandbox accounts connected, webhook secrets present.

## What is broken or incomplete

1. **No admin user exists.** All 5 accounts have the `member` role, zero `admin`. Every `/admin/*` page (imports, publishing, commerce, analytics, asset editor) is unreachable, and admin-only reads such as contact-form messages can't be viewed by anyone.
2. **Downloads deliver nothing.** All 2,293 assets have an empty `download_url`, so the Download Center always shows the "file coming soon" placeholder. Purchases give access to on-page content only — no files.
3. **Product price IDs look like placeholders.** Products carry lookup keys such as `framework_library_onetime`. Checkout resolves them at runtime against Stripe, so if those lookup keys were never created in the live account, paid checkout fails at the payment step. This needs a live verification pass.
4. **Free products can't be claimed through checkout.** Three products (`prompt-library`, `quickstart-kit`, `vision-worksheet`) have no price and are skipped by the checkout builder, so a cart of only free items has no working path to grant entitlements.
5. **AI features are demo-only.** Copilot, recommendations, and AI search all resolve to the deterministic demo engine — `resolveProvider` returns the demo provider on both branches, even though the platform AI key is available.
6. **Transactional email is a stub.** Order, license, and delivery events only `console.log`; no customer receives a receipt or download link.
7. **Business systems remain demo-shaped**: only 3 systems with hardcoded demo progress, which reads as unfinished next to a 2,293-asset catalogue.

## Recommended fix order

**P0 — blocks real customers**
- Grant your account the `admin` role so the back office and message inbox become usable.
- Verify each paid product's Stripe price against the live account, correct any mismatched lookup key, and surface a clear failure instead of a silent skip.
- Add a free-claim path so zero-price products grant entitlements without touching Stripe.

**P1 — completes the promise of a purchase**
- Attach real files: storage-backed `download_url` values (starting with flagship collections) and a Download Center that prefers real files.
- Wire transactional email through the platform sender for order confirmation, license delivery, and download links.

**P2 — quality and depth**
- Switch the AI layer to the platform AI gateway so Copilot, search, and recommendations do live reasoning, keeping the demo engine as fallback.
- Replace demo progress on business systems with real per-user progress and expand the system library.

## Technical notes

- Role fix is a single insert into `public.user_roles`; `has_role` already gates admin UI and policies.
- Checkout logic lives in `src/utils/payments.functions.ts` (`stripe.prices.list({ lookup_keys })`); free-product handling and error surfacing go there.
- AI provider switch is `resolveProvider` in `src/lib/ai/provider.ts` plus a server function calling the AI gateway with `LOVABLE_API_KEY`.
- Email hooks are already provider-agnostic in `src/lib/commerce/notifications.server.ts` — only the sender needs implementing.
- Downloads read `download_url` via `src/lib/content/asset-experience.ts`; files would live in a storage bucket.

Tell me which items to take on and I will implement them in that order.