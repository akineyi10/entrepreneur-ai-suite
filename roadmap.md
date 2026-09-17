# Product simplification roadmap

- [x] Audit architecture, routes, data, access, commerce, and core customer journeys
- [x] Simplify product navigation and hierarchy
- [x] Rebuild homepage narrative using existing systems and data
- [x] Restructure dashboard around the next action
- [x] Improve Vault discovery and resource detail guidance
- [x] Strengthen goal-based journeys and Business Systems
- [x] Add contextual AI guidance and align Academy positioning
- [x] Demote AI Defense to Specialized Solutions without removing functionality
- [x] Clean up copy, disclaimers, trademarks, and duplicate presentation
- [x] Verify public and authenticated core routes, metadata, console health, and desktop rendering
- [x] Verify mobile layout and navigation on the homepage and authenticated dashboard
- [ ] Verify checkout, promo codes, and paid/free access boundaries with controlled test transactions

# Activation Engine V1

- [x] Architecture audit (reuse existing goals, journey, systems, assets, analytics, auth)
- [x] Additive data foundation: business_profiles, business_assessments, roadmaps, roadmap_milestones, business_outputs (RLS own-row, grants, triggers)
- [x] Deterministic catalogue: stages, goals, qualification questions, roadmap templates mapped to real assets
- [x] Business setup wizard (/setup) with progressive profiling and "roadmap is ready" completion screen
- [x] Roadmap list and execution workspace (/roadmap, /roadmap/$milestoneId)
- [x] My Business page (profile, goal, roadmap, assessment, saved outputs)
- [x] Dashboard rewired: setup CTA, single next action, roadmap progress, recent outputs
- [x] Copilot receives approved business context and contextual starters
- [x] Analytics events for the activation funnel
- [x] Typecheck clean; signed-in render check of dashboard, setup, roadmap, my-business (no console errors)
- [x] End-to-end setup → roadmap → milestone completion run on two isolated QA accounts (desktop + mobile)
- [x] Mobile render check of setup, roadmap, my-business, dashboard (no horizontal overflow, no console errors)
- [ ] Paid entitlement boundary pass for the new flow (no safe paid test account; premium downloads remain server-verified and untouched by activation code)

# Activation Engine V1 — QA & hardening

- [x] Roadmap integrity: 5 goals × 6 stages generate 5–8 milestones; every mapped asset exists
- [x] Adaptive qualification questions correct per goal; unrelated questions absent
- [x] Cross-user isolation (read/update/delete/insert all blocked by RLS)
- [x] Unauthenticated direct URLs redirect to /login?redirect=...
- [x] Persistence across sign-out/sign-in; no data loss
- [x] Duplicate-submission protection (pending guards + one-active-roadmap index; no duplicate rows observed)
- [x] Goal change preserves previous roadmap, milestones and outputs (archived, not deleted)
- [x] Setup edits offer "Save & keep current roadmap" instead of silently rebuilding it
- [x] AI failure fallback: friendly copilot message, no raw error text, rest of workspace unaffected
- [x] Empty states for dashboard, roadmap, my-business (no undefined/NaN/null)
- [x] Performance: dashboard issues 10 distinct API reads, no duplicates or N+1
- [x] Accessibility: labelled inputs, fieldset legends, visible focus, aria-labelled progress, status conveyed in text
- [x] Regression smoke: vault, journey, goals, academy, store, billing, prompt-builder, notes, defense, achievements, my-library
