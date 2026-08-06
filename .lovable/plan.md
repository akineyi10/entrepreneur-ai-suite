# Give visitors real access to the assets

## What I found

The assets themselves are fine — the database holds 2,293 assets (2,273 published) across 27 categories, and public read access works: an anonymous request to the catalogue returns rows and reports a total of 2,273.

The problem is on the site side, and it is two separate things:

1. **Every asset page is behind the login wall.** `/vault` and `/vault/<asset-id>` live in the authenticated area. A visitor who clicks "Open the Master Asset Vault" from the homepage or the library is redirected to `/login?redirect=/vault`. So from a visitor's point of view there is nothing to browse — and Google can't index a single asset page either.
2. **The public library silently caps at 1,000 rows.** The catalogue fetch requests every asset with no paging, and the backend API returns at most 1,000 rows per request. That's why the live site says "1,000 published assets across 18 business categories" and "Showing 1000 of 1000" instead of 2,273 across 27 — nine whole categories (Product, Pricing, Hiring & Team, Legal & Compliance, Partnerships, Customer Success, Case Studies, Business Dashboards and others) never load, so their category filters look empty.

The homepage "assets in the vault" counter reads from the same capped fetch, which is why it also shows a round 1,000.

## What to build

**1. Public asset detail pages**
Add a public route `/library/<asset-id>` (SSR on, no auth gate) that renders the existing asset detail template in preview mode:
- Always public: title, type, category, tags, summary, description, purpose, why it matters, when to use, version, difficulty, estimated time, related assets.
- Still gated: the premium body (steps, AI prompt, worked example, common mistakes) and downloads. Instead of the body, show a "Sign in to unlock the full playbook" card with sign-in / pricing CTAs.
- No database change is needed for this: the premium fields are already blocked at the column level for anonymous readers, and the entitlement-checked function that serves them simply returns nothing when signed out.
- Full SEO head per asset (title, description, canonical, og/twitter), plus JSON-LD, and include these pages in the sitemap.

**2. Fetch the whole catalogue**
Page the asset fetch in batches of 1,000 until everything is loaded, so the library, the category filters and every count reflect all 2,273 published assets across 27 categories.

**3. Wire the public journey**
- Library cards and search results link to the new public `/library/<id>` page instead of the members-only vault route.
- Homepage / library "Open the Master Asset Vault" buttons point signed-out visitors at `/library` (browse everything) and signed-in members at `/vault`.
- Keep `/vault` exactly as it is for members; add a redirect from the public page to the member page when the visitor is already signed in, so members keep the full experience.

**4. Category browsing**
Add `/library` category filtering by URL (`/library?category=Pricing`) so category links are shareable and indexable, and show the real per-category counts.

## Technical notes

- Files touched: `src/lib/queries/assets.ts` (paged fetch), `src/routes/library.tsx` (links, category param), a new `src/routes/library.$assetId.tsx`, `src/components/vault/AssetDetailTemplate.tsx` (locked-state rendering), `src/routes/sitemap[.]xml.ts`, and homepage CTA components.
- No migration required. Column-level grants and the existing published-only read policy already give anonymous visitors exactly the safe fields.
- The 1,000-row cap is the API's hard page size, so the fix is range-based paging, not a bigger limit.
