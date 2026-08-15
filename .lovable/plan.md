# Add 900+ Marketing & Productivity Prompts as Freemium Asset Packs

Turn the uploaded prompt file into a structured, sellable add-on inside the Master Asset Vault.

## What the file contains

The uploaded text contains ~900 prompts across 18 categories:

- Marketing Strategy (50)
- Brand Strategy (50)
- Copywriting (50)
- Social Media Strategy (50)
- Brand Identity (50)
- Brand Analysis (50)
- Competitor Analysis (50)
- Market Analysis (50)
- SEO (50)
- Paid Search (50)
- Google & Meta Ads (50)
- Influencer Strategy (50)
- Brand Visual Creation (50)
- Brand Pricing Strategy (50)
- Brand Distribution Strategy (50)
- Brand Sales Strategy (50)
- CRM Strategy (50)
- Productivity (150)

## Freemium split

- **Free** — added to the existing `prompt-library` product:
  - Marketing Strategy
  - Productivity
  - ~200 prompts total, keeps the current free lead magnet strong.

- **Premium** — new product `marketing-prompt-mastery`:
  - All remaining 16 categories
  - ~700 prompts total
  - Proposed price: **$69 one-time** (aligned with the existing $39–$149 product range).

## Asset structure

Create **18 Prompt-type assets** with canonical IDs `P-001` through `P-018`.

Each asset is a "prompt pack":
- Title, subtitle, summary, purpose, and usage guidance
- `description` field holds the full numbered list of prompts for that category
- `steps` shows how to fill in `<business>`, `<persona>`, `<USP>`, `<challenges>` placeholders
- `example` gives one filled-out prompt
- `mistakes` lists common misuse patterns
- Tags derived from the category name

This keeps the Vault browsable (18 assets instead of 900) while making every individual prompt readable and copyable on the detail page.

## Product & delivery plan

1. **Create the premium product** `marketing-prompt-mastery` in Stripe as a one-time digital good, synced to the `public.products` table.
2. **Link assets**:
   - Free packs → existing `prompt-library` product
   - Premium packs → new `marketing-prompt-mastery` product
3. **Update download generation** so prompt-pack detail pages and product workbooks render the full prompt list as Markdown.
4. **Publish immediately** — all 18 assets inserted with `status = 'Published'`.

## Expected outcome

- Visitors get 200 free prompts by claiming the existing Prompt Library.
- Paid customers unlock 700 additional prompts across marketing, brand, and sales categories.
- Each pack is downloadable as a Markdown workbook and appears in My Library after purchase.
- The Vault search and category filters surface the new content right away.
