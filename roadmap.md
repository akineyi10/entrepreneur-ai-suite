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
- [ ] End-to-end setup → roadmap → milestone completion run (not executed: would write business data to a live customer account)
- [x] Mobile render check of setup, roadmap, my-business, dashboard (no horizontal overflow, no console errors)
- [ ] Paid/free entitlement boundary pass for the new flow
