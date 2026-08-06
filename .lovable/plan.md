# Full-Sweep Asset Population — All Business Categories

Goal: every business category in the Hub gets a complete, published set of assets, generated at scale rather than hand-written one by one.

## Category map (16 categories)

Existing, topped up to full depth:
Business Strategy, Business Planning, Marketing, Sales, Operations, Finance, Brand, Offers, Automation, Research

New categories added:
Hiring & Team, Customer Success, Pricing, Product, Partnerships, Legal & Compliance

(The Collection 001 families — AI Prompt Library, Business Templates, Visual Frameworks, Business Dashboards, Case Studies — stay as they are.)

## What gets created

Each category gets 25 modules. Each module gets 5 linked assets:

```text
Module N  ->  Framework   (the teaching model)
          ->  Worksheet   (apply it to your business)
          ->  Prompt Pack (AI prompts for the same job)
          ->  Template    (ready-to-use document)
          ->  Diagram     (one-page visual)
```

25 modules x 5 assets x 16 categories = 2,000 assets, all cross-linked as a module chain and published.

Every asset is fully authored: summary, purpose, why it matters, when to use, step-by-step actions, a working AI prompt, a worked example, common mistakes, difficulty, time estimate, tags, and SEO title/description.

## How it will be built

Waves of 4 categories at a time so you can review quality before the rest runs:

1. Wave 1 — Business Strategy, Marketing, Sales, Finance
2. Wave 2 — Operations, Offers, Brand, Automation
3. Wave 3 — Business Planning, Research, Pricing, Product
4. Wave 4 — Hiring & Team, Customer Success, Partnerships, Legal & Compliance

After Wave 1 you see the results in the Vault and can say "keep going" or adjust tone/depth before the remaining 1,500 are generated.

## Collections

Each category becomes its own collection (e.g. "Sales Operating System", "Marketing Engine") with its 125 assets attached in module order, so the Collections page and Vault filters populate automatically.

## Technical notes

- Module outlines and asset bodies are generated with the AI gateway from a fixed per-family prompt contract, validated against the existing import schema, then written through the existing bulk import path (upsert on `id`, auto-link to collection).
- Permanent IDs follow the existing convention with a per-category prefix, e.g. `SAL-F-001`, `SAL-W-001`, `SAL-P-001`, `SAL-T-001`, `SAL-D-001`. Nothing already in the vault is overwritten.
- `related` is populated across the 5 assets of each module plus adjacent modules, so the Knowledge Graph and related-asset shelves work with no manual wiring.
- Rows are written with `status = 'Published'`, `visibility = 'public'`, `published_at = now()`, and unique slugs; duplicate-slug validation runs before commit.
- New collection rows are inserted via migration; asset rows go through the data-insert path in chunks with rollback on failure.
- No UI redesign — this is content plus one new collection row per category.

## Out of scope

- Downloadable files (PDF/XLSX) — assets ship with the graceful "file coming soon" state already built.
- The existing 9 Draft / 14 In Review assets stay as they are, per your choice to publish only the new ones.
