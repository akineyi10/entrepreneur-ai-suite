# AI Business Hub Product Simplification

## Goal
Make AI Business Hub feel like one guided business operating system:

```text
Goal → Business System → Resource → AI Assistance → Action → Progress
```

Preserve all existing data, purchases, subscriptions, routes, integrations, courses, assets, Business Systems, and AI Defense functionality. This work changes hierarchy and presentation rather than deleting product capabilities.

## Confirmed baseline
- The product already has working public pages, authenticated workspaces, 2,311 assets, three Business Systems, Academy content, customer progress, subscriptions, one-time products, entitlements, downloads, AI tools, and AI Defense.
- Access-sensitive customer data is already isolated through account-scoped policies; AI Defense is organization-scoped.
- Stripe is connected for live payments, and existing Free, Starter, Professional, and Enterprise plans will remain the source of truth.
- Thirty exact duplicate-title groups exist in the asset catalogue. They will be audited and classified without deleting or changing internal IDs.
- No destructive database work is required or planned.

## 1. Unify the product language
- Standardize the official tagline to **Build Smarter. Grow Faster. Automate Everything.**
- Present AI Business Hub consistently as an AI-powered business operating system for entrepreneurs and business builders.
- Add a reusable lifecycle component for Start → Plan → Build → Grow → Automate → Measure, used only in onboarding, dashboard, Business Systems, and Academy orientation.
- Reduce unnecessary trademark marks in customer-facing headings while preserving the main brand mark.

## 2. Simplify navigation
### Public navigation
- Platform
- Business Systems
- Master Asset Vault
- Academy
- Pricing
- Resources
- Specialized Solutions
- Sign In / Start Free

The Store remains available from Resources/footer and direct URLs, but no longer competes with membership. AI Defense moves beneath Specialized Solutions as **Government, Security & Compliance**.

### Signed-in navigation
- **Home:** Dashboard
- **Build:** My Journey, Business Systems, AI Copilot
- **Learn:** Academy
- **Resources:** Master Asset Vault, Saved Resources
- **Track:** Goals & Progress
- **Account:** Profile, Subscription & Billing, Settings, Support
- **More:** Store purchases/downloads, notifications, product updates, and Specialized Solutions

Prompt Builder and Prompt Library remain accessible within AI Copilot/Vault. Individual asset-type links leave the primary menu. Admin navigation remains role-gated.

## 3. Rebuild the homepage story
Replace the current competing sections with the requested sequence:
1. Exact new headline, supporting copy, official tagline, Start Free, Explore the Platform, and an updated real-product UI representation.
2. Five goal cards that link to guided Business System entry points.
3. A simple six-step “How it works” flow.
4. One compact connected-resource ecosystem.
5. One real Launching a Business workflow using the existing Start a Business system and its linked assets.
6. AI Copilot as contextual guidance, not a generic chatbot.
7. Academy as the learning layer.
8. Existing membership plans, loaded from current pricing data without invented prices.
9. Trust section limited to verifiable mission, responsible-AI, support, and secure-payment statements.
10. Final account-creation CTA and official tagline.

The Starter System remains in the Store and recommendation surfaces, not mid-homepage. Repetitive grids, duplicated explanations, and unrelated product pitches will be removed from the homepage only.

## 4. Make the dashboard answer “What should I do next?”
Recompose the dashboard around:
- Personal greeting
- Continue where you left off, using actual journey/resource/progress data
- One recommended next action
- New-user 7-Day Journey invitation, changing to Continue Journey after progress starts
- Five goal choices
- A compact journey progress view
- Ask AI Copilot
- At most six relevant resources
- One progress summary for journey, goals, courses, and achievements

Remove fabricated/demo activity, health scores, download counts, and static company examples from the primary dashboard. Existing deeper pages remain available.

## 5. Improve goal and Business System guidance
- Align goal labels everywhere: Start a Business, Grow Revenue, Build Your Brand, Automate Work, Scale Operations.
- Make goal selection account-backed using the existing goals table rather than browser-only demo state.
- Route each goal to a guided Business System sequence, never a generic search result.
- Make each system visibly sequence resources, actions, and measurement; add contextual “Ask AI Copilot” actions.
- Preserve existing system URLs and asset relationships.

## 6. Improve the Master Asset Vault
- Keep the Vault as the central resource repository.
- Organize discovery around goal, stage/function where existing tags/categories support them, asset type, difficulty, access, recency, usage, and favorites.
- Rename customer-facing “Prompt” labels to “AI Prompts” and add Business Resources as a clear catch-all without changing stored asset types.
- Replace synthetic “most viewed/downloaded” ordering with honest supported sorting; do not present deterministic fake popularity as usage.
- Keep internal IDs stable and show a consistent display ID.
- Make filters mobile-friendly and retain useful empty/error states.

## 7. Standardize resource pages
Use existing asset fields and components to present:
- Overview
- What This Does
- Best For
- When to Use It
- What You Need Before Starting
- Resource / steps
- How to Use It
- Example
- Pro Tips / common mistakes
- Related Assets
- Next Recommended Action

Add Copy Prompt, Download, Use This Resource, and upgrade/access states as applicable. Add “Ask AI Copilot About This” with resource context. Add concise educational notices only to legal, tax, financial, compliance, cybersecurity, government, employment, and contract-related resources.

## 8. Align AI, Academy, and specialized solutions
- Keep AI Copilot central and expose Prompt Builder and Prompt Library as supporting tools inside it.
- Position Academy as the learning layer; promote “Getting Started with AI Business Hub” only if existing real course material can support it—no placeholder videos.
- Remove visible demo/placeholder claims from production customer pages where real account data is available; clearly label genuinely local/demo content that cannot safely be migrated in this sprint.
- Preserve all eight AI Defense modules and data. Remove AI Defense from core entrepreneur navigation and expose it through Specialized Solutions → Government, Security & Compliance.
- Add a concise Responsible AI page covering verification and appropriate human review for high-impact decisions.

## 9. Content and catalogue cleanup
- Produce a non-destructive duplicate audit classifying exact-title groups as true duplicate, distinct use case, version/update, or related asset.
- Where content safely supports it, select canonical public presentation or clarify titles; preserve IDs, links, relationships, purchase history, and database rows.
- Do not mass-change IDs. Use existing IDs as stable internal IDs and standardize only their display treatment.
- Normalize vague CTA copy to the approved action vocabulary.

## 10. Quality and SEO
- Correct route-level metadata and use `https://www.aibusinesshubcom.com` consistently; remove root-level page-specific social metadata that can override leaf pages.
- Update sitemap priorities to reflect membership-first navigation while preserving valid public URLs.
- Audit headings, labels, focus states, keyboard use, modal/menu behavior, alt text, touch targets, and overflow on mobile.
- Replace raw interactive elements in touched customer paths with the existing design-system controls where appropriate.
- Reduce avoidable duplicate catalogue requests and keep current caching/loading patterns unless measurements justify a targeted change.

## Validation
- Run focused type/tests and the project build validation provided by the environment.
- Test public desktop and mobile: homepage, navigation, Library/Vault preview, Business Systems, Academy positioning, Pricing, Store, Specialized Solutions, login/register/reset, 404, metadata, and overflow.
- Test signed-in flows where the provided session permits: dashboard, onboarding, 7-Day Journey, goals, Vault filters/search/favorites/details/download access, AI Copilot, Prompt Builder, Academy/course progress, account/settings/support, purchases/downloads, and AI Defense entry.
- Verify authorization boundaries through code/policies and safe read-only checks; do not alter customer purchase or subscription records.
- Verify checkout configuration and promotion-code validation only as far as non-destructive test tooling permits. Do not place live orders or claim unperformed payment outcomes.

## Data safety
- No tables, assets, courses, users, progress, purchases, subscriptions, or AI Defense records will be deleted.
- No Stripe products, prices, or coupons will be changed.
- No schema migration is planned. If implementation uncovers a genuinely necessary schema change, stop and revise the plan before applying it.
