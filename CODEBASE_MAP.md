# AI Business Hub — Codebase Map

Indexed map of the repository, generated from the source tree on 2027-01-01. Companion to [ARCHITECTURE.md](./ARCHITECTURE.md) (system design, services, credentials) and [README.md](./README.md) (setup, deployment). Line counts are approximate orientation aids, not quality measures.

## How the app fits together

- **Routes** (`src/routes/`) are file-based (TanStack Router). `_authenticated/` requires a Supabase session; `admin.*` routes are owner tooling; `api/public/` holds the two webhooks — the only true API routes.
- **Server functions** (`src/utils/*.functions.ts`) are the backend: TanStack `createServerFn` handlers that run in the Cloudflare Worker with Supabase auth middleware.
- **Libraries** (`src/lib/`) hold the engines: `ai/` (Copilot + voice), `activation/` (roadmap/catalogue), `commerce/` (payments), `email/`, plus Stripe and Supabase clients.
- **Seed data** (`src/data/`) mirrors database content. `src/lib/activation/catalog.ts` validates milestone asset links against `src/data/assets.ts` — an asset must exist in BOTH the database and the seed catalogue before a milestone can link to it.
- **Database** schema lives in `supabase/migrations/`; the live database is Supabase project `bsfwzcrwonzrhrjqrsnq`.

## Server functions (src/utils)

| File | Exports / role |
|---|---|
| `ai.functions.ts` | `aiComplete` — Copilot text completion via Gemini (auth required; 12,000-char per-message cap; model allowlist + `AI_MODEL` override) |
| `voice.functions.ts` | `createVoiceSession` — voice gate: Pro/Enterprise tier check, monthly usage vs 300-min cap, mints the Gemini Live ephemeral token |
| `payments.functions.ts` | 7 functions — checkout sessions, subscription management, billing portal |
| `downloads.functions.ts` | 4 functions — entitled file downloads |
| `commerce.functions.ts` | 2 functions — cart/order operations |
| `validator.functions.ts` | 2 functions — Idea Validator scoring |

## Webhooks (src/routes/api/public)

| File | Role |
|---|---|
| `payments/webhook.ts` | Stripe webhook (`?env=live`): verifies signature, upserts subscriptions/orders/entitlements with the service-role key |
| `free-kit/webhook.ts` | Free Kit delivery hook |

## Key libraries

| Path | Role |
|---|---|
| `src/lib/ai/provider.ts` | Copilot provider: system prompt, ground-truth rules, saved-outputs grounding, voice system instruction builder |
| `src/lib/ai/use-copilot-context.ts` | Builds the member context (profile + saved business outputs, budgeted to the 12k cap) |
| `src/lib/ai/conversations.ts` | Copilot conversations — server-backed (Supabase `copilot_conversations`), react-query cache |
| `src/lib/ai/live-client.ts` | Gemini Live WebSocket client (v1beta Constrained endpoint, binary-frame decoding, session resumption) |
| `src/components/ai/VoiceCall.tsx` | Voice call panel: connect/mute/end, transcript, usage metering to `voice_usage` |
| `src/components/ai/CopilotChat.tsx` | Copilot chat UI + Talk button + guided-mode finish handling |
| `src/lib/activation/catalog.ts` | Goals, industries, roadmap templates, milestone definitions, `assetExists` filter |
| `src/lib/activation/use-activation.ts` | Member activation data hooks (profile, assessment, roadmap, outputs) |
| `src/lib/commerce/` | Payment helpers, Stripe server helpers, notifications |
| `src/lib/email/resend.server.ts` | Resend sender (info@aibusinesshubhq.com) |
| `src/lib/email-templates/` | Supabase Auth email templates (signup, recovery, magic link, invite, change, reauth) |
| `src/integrations/supabase/` | Browser + server Supabase clients, auth middleware, generated types |

## Full file index

Every file under `src/`, grouped by directory (line counts in parentheses).

### `src/`

- `routeTree.gen.ts` (2530)
- `router.tsx` (24)
- `server.ts` (61)
- `start.ts` (35)
- `styles.css` (216)

### `src/assets/`

- `unlocking-business-growth-with-ai.mp4.asset.json` (11)

### `src/components/`

- `PaymentTestModeBanner.tsx` (31)
- `StripeEmbeddedCheckout.tsx` (63)

### `src/components/academy/`

- `AcademyPrimitives.tsx` (83)
- `ContinueLearning.tsx` (66)
- `CourseCard.tsx` (70)
- `PathCard.tsx` (60)

### `src/components/activation/`

- `NextActionCard.tsx` (65)

### `src/components/admin/`

- `AssetEditorDialog.tsx` (335)
- `OpsPrimitives.tsx` (266)

### `src/components/ai/`

- `AiSearchPanel.tsx` (130)
- `CopilotChat.tsx` (298)
- `InsightCards.tsx` (19)
- `PreviewBadge.tsx` (10)
- `PromptBuilder.tsx` (206)
- `RecommendationGrid.tsx` (46)
- `VoiceCall.tsx` (286)

### `src/components/app/`

- `AppShell.tsx` (106)
- `AppSidebar.tsx` (113)

### `src/components/defense/`

- `DefenseShell.tsx` (133)
- `RecordWorkbench.tsx` (604)
- `primitives.tsx` (168)

### `src/components/home/`

- `ChooseYourGoal.tsx` (48)
- `FeaturedProduct.tsx` (86)
- `FeaturedSystems.tsx` (51)
- `Hero.tsx` (70)
- `HeroDashboard.tsx` (124)
- `HowItWorks.tsx` (37)
- `Newsletter.tsx` (103)
- `Outcomes.tsx` (35)
- `PlatformStory.tsx` (132)
- `Section.tsx` (46)
- `VideoSection.tsx` (104)
- `WhyHub.tsx` (37)

### `src/components/marketing/`

- `ExitIntentModal.tsx` (67)
- `LeadMagnetPage.tsx` (250)

### `src/components/resources/`

- `ArticleCard.tsx` (25)

### `src/components/shared/`

- `BusinessLifecycle.tsx` (32)

### `src/components/site/`

- `AuthCard.tsx` (69)
- `AuthMethods.tsx` (184)
- `PageShell.tsx` (46)
- `SiteFooter.tsx` (138)
- `SiteHeader.tsx` (169)

### `src/components/state/`

- `DataStates.tsx` (93)

### `src/components/store/`

- `ProductCard.tsx` (76)
- `ProductReviews.tsx` (162)

### `src/components/success/`

- `AchievementCard.tsx` (46)
- `NotificationBell.tsx` (81)
- `OptionGrid.tsx` (48)

### `src/components/systems/`

- `SystemCard.tsx` (92)

### `src/components/ui/`

- `accordion.tsx` (51)
- `alert-dialog.tsx` (115)
- `alert.tsx` (49)
- `aspect-ratio.tsx` (5)
- `avatar.tsx` (47)
- `badge.tsx` (32)
- `breadcrumb.tsx` (101)
- `button.tsx` (49)
- `calendar.tsx` (177)
- `card.tsx` (55)
- `carousel.tsx` (240)
- `chart.tsx` (331)
- `checkbox.tsx` (26)
- `collapsible.tsx` (11)
- `command.tsx` (143)
- `context-menu.tsx` (186)
- `dialog.tsx` (104)
- `drawer.tsx` (98)
- `dropdown-menu.tsx` (187)
- `form.tsx` (171)
- `hover-card.tsx` (27)
- `input-otp.tsx` (73)
- `input.tsx` (22)
- `label.tsx` (21)
- `menubar.tsx` (228)
- `navigation-menu.tsx` (120)
- `pagination.tsx` (98)
- `popover.tsx` (31)
- `progress.tsx` (25)
- `radio-group.tsx` (36)
- `resizable.tsx` (37)
- `scroll-area.tsx` (44)
- `select.tsx` (152)
- `separator.tsx` (24)
- `sheet.tsx` (122)
- `sidebar.tsx` (744)
- `skeleton.tsx` (7)
- `slider.tsx` (23)
- `sonner.tsx` (23)
- `switch.tsx` (27)
- `table.tsx` (94)
- `tabs.tsx` (53)
- `textarea.tsx` (21)
- `toggle-group.tsx` (57)
- `toggle.tsx` (42)
- `tooltip.tsx` (32)

### `src/components/vault/`

- `AssetActivityWidgets.tsx` (104)
- `AssetCard.tsx` (106)
- `AssetDetailTemplate.tsx` (333)
- `AssetProgress.tsx` (77)
- `AssetShelf.tsx` (123)
- `DownloadCenter.tsx` (103)
- `Highlight.tsx` (20)
- `KnowledgeGraph.tsx` (60)
- `RelatedAssets.tsx` (84)
- `RelatedContent.tsx` (70)
- `RichContent.tsx` (280)
- `StatusBadge.tsx` (30)
- `VersionHistory.tsx` (51)

### `src/components/workspace/`

- `AiCoachPanel.tsx` (44)
- `BusinessRoadmap.tsx` (70)
- `BusinessSnapshot.tsx` (124)
- `HealthScore.tsx` (81)
- `NotesPanel.tsx` (171)
- `ProgressRing.tsx` (43)
- `ProgressTracking.tsx` (91)
- `TodaysFocus.tsx` (178)

### `src/data/`

- `academy.ts` (1083)
- `asset-meta.ts` (75)
- `assets.ts` (1216)
- `marketing.ts` (371)
- `resources.ts` (293)
- `success.ts` (149)
- `systems.ts` (117)
- `workspace.ts` (123)

### `src/hooks/`

- `use-auth.tsx` (141)
- `use-mobile.tsx` (19)
- `use-sign-out.tsx` (22)
- `useStripeCheckout.tsx` (29)

### `src/integrations/lovable/`

- `index.ts` (53)

### `src/integrations/supabase/`

- `auth-attacher.ts` (15)
- `auth-middleware.ts` (109)
- `client.server.ts` (69)
- `client.ts` (69)
- `previewAuthStorage.ts` (93)
- `types.ts` (2631)

### `src/lib/`

- `analytics.ts` (88)
- `error-capture.ts` (81)
- `error-page.ts` (30)
- `local-store.ts` (63)
- `lovable-error-reporting.ts` (58)
- `stripe.server.ts` (141)
- `stripe.ts` (36)
- `utils.ts` (6)

### `src/lib/academy/`

- `progress.ts` (164)

### `src/lib/activation/`

- `catalog.ts` (265)
- `use-activation.ts` (373)

### `src/lib/ai/`

- `conversations.ts` (157)
- `live-client.ts` (372)
- `provider.ts` (217)
- `recommendations.ts` (122)
- `search.ts` (104)
- `settings.ts` (49)
- `types.ts` (70)
- `use-copilot-context.ts` (90)

### `src/lib/commerce/`

- `notifications.server.ts` (152)
- `payments.ts` (91)
- `stripe-helpers.server.ts` (238)

### `src/lib/content/`

- `asset-experience.ts` (192)
- `asset-index.ts` (108)
- `collection-001-placeholders.ts` (68)
- `import-runner.ts` (182)
- `import-schema.ts` (388)
- `import-templates.ts` (232)
- `save-file.ts` (12)

### `src/lib/defense/`

- `ai.ts` (187)
- `config.ts` (200)
- `readiness.ts` (273)

### `src/lib/email/`

- `resend.server.ts` (93)

### `src/lib/email-templates/`

- `email-change.tsx` (111)
- `invite.tsx` (98)
- `magic-link.tsx` (89)
- `reauthentication.tsx` (82)
- `recovery.tsx` (90)
- `signup.tsx` (105)

### `src/lib/mcp/`

- `index.ts` (37)
- `supabase.ts` (65)

### `src/lib/mcp/tools/`

- `create-note.ts` (28)
- `get-vault-asset.ts` (36)
- `list-collections.ts` (24)
- `list-favorites.ts` (23)
- `list-notes.ts` (27)
- `save-asset.ts` (22)
- `search-vault-assets.ts` (49)

### `src/lib/queries/`

- `admin.ts` (269)
- `asset-admin.ts` (186)
- `assets.ts` (156)
- `cart.ts` (118)
- `catalog.ts` (53)
- `commerce.ts` (279)
- `contact.ts` (32)
- `content.ts` (121)
- `defense.ts` (313)
- `import-jobs.ts` (138)
- `newsletter.ts` (28)
- `public-assets.ts` (40)
- `subscriptions.ts` (107)
- `success.ts` (276)
- `systems.ts` (55)
- `timeout.ts` (29)
- `user-data.ts` (238)

### `src/lib/success/`

- `use-achievement-engine.ts` (82)
- `use-journey.ts` (54)

### `src/routes/`

- `README.md` (21)
- `[.]lovable.oauth.consent.tsx` (140)
- `__root.tsx` (208)
- `about.tsx` (125)
- `ai-defense.tsx` (103)
- `business-systems.tsx` (67)
- `checkout.cancelled.tsx` (44)
- `checkout.return.tsx` (130)
- `contact.tsx` (176)
- `forgot-password.tsx` (79)
- `free-kit.tsx` (260)
- `index.tsx` (42)
- `library.$assetId.tsx` (220)
- `library.index.tsx` (273)
- `login.tsx` (109)
- `mcp.ts` (18)
- `newsletter.tsx` (104)
- `pricing.tsx` (94)
- `privacy.tsx` (128)
- `products.tsx` (99)
- `prompt-pack.tsx` (23)
- `register.tsx` (113)
- `reset-password.tsx` (77)
- `resources.$slug.tsx` (176)
- `resources.category.$categorySlug.tsx` (87)
- `resources.index.tsx` (184)
- `responsible-ai.tsx` (16)
- `sitemap[.]xml.ts` (137)
- `store.$slug.tsx` (447)
- `store.index.tsx` (198)
- `terms.tsx` (136)
- `vision-worksheet.tsx` (23)

### `src/routes/[.mcp]/`

- `list-tools.ts` (19)

### `src/routes/[.mcp]/invoke-tool/`

- `$tool.ts` (19)

### `src/routes/[.well-known]/`

- `oauth-protected-resource.ts` (18)

### `src/routes/_authenticated/`

- `academy.courses.$courseId.tsx` (269)
- `academy.courses.index.tsx` (153)
- `academy.dashboard.tsx` (188)
- `academy.index.tsx` (120)
- `academy.learn.$courseId.tsx` (287)
- `academy.paths.$slug.tsx` (106)
- `academy.paths.index.tsx` (46)
- `achievements.tsx` (70)
- `admin.academy.courses.tsx` (58)
- `admin.academy.lessons.tsx` (50)
- `admin.academy.modules.tsx` (49)
- `admin.academy.paths.tsx` (50)
- `admin.analytics.assets.tsx` (68)
- `admin.analytics.content.tsx` (54)
- `admin.analytics.index.tsx` (68)
- `admin.analytics.tsx` (39)
- `admin.analytics.users.tsx` (63)
- `admin.asset-index.tsx` (236)
- `admin.assets.tsx` (290)
- `admin.audit.tsx` (74)
- `admin.commerce.tsx` (150)
- `admin.entitlements.tsx` (85)
- `admin.flags.tsx` (48)
- `admin.health.tsx` (145)
- `admin.import.tsx` (417)
- `admin.index.tsx` (119)
- `admin.launch.tsx` (247)
- `admin.notifications.tsx` (87)
- `admin.products.tsx` (84)
- `admin.promotions.tsx` (162)
- `admin.publishing.tsx` (284)
- `admin.releases.tsx` (115)
- `admin.systems.tsx` (37)
- `admin.tsx` (91)
- `admin.users.tsx` (68)
- `billing.tsx` (159)
- `cart.tsx` (124)
- `checkout.tsx` (271)
- `collections.$slug.tsx` (158)
- `collections.index.tsx` (105)
- `copilot.tsx` (69)
- `dashboard.tsx` (130)
- `defense.compliance.tsx` (167)
- `defense.evidence.tsx` (249)
- `defense.executive.tsx` (185)
- `defense.index.tsx` (198)
- `defense.intel.tsx` (156)
- `defense.opportunities.tsx` (85)
- `defense.rfp.tsx` (399)
- `defense.risk.tsx` (167)
- `defense.threats.tsx` (111)
- `downloads.tsx` (227)
- `goals.tsx` (31)
- `help.tsx` (255)
- `idea-validator.tsx` (500)
- `journey.tsx` (151)
- `licenses.tsx` (97)
- `my-business.tsx` (247)
- `my-library.tsx` (352)
- `notes.tsx` (33)
- `notifications.tsx` (118)
- `onboarding.tsx` (178)
- `orders.tsx` (200)
- `prompt-builder.tsx` (33)
- `roadmap.$milestoneId.tsx` (345)
- `roadmap.index.tsx` (312)
- `route.tsx` (14)
- `search.tsx` (252)
- `settings.ai.tsx` (195)
- `settings.profile.tsx` (249)
- `setup.tsx` (468)
- `subscription.tsx` (144)
- `updates.tsx` (208)
- `vault.$assetId.tsx` (55)
- `vault.index.tsx` (500)
- `weekly-review.tsx` (186)
- `welcome.tsx` (149)

### `src/routes/api/public/free-kit/`

- `webhook.ts` (210)

### `src/routes/api/public/payments/`

- `webhook.ts` (313)

### `src/routes/lovable/email/auth/`

- `preview.ts` (116)
- `webhook.ts` (400)

### `src/utils/`

- `ai.functions.ts` (76)
- `commerce.functions.ts` (83)
- `downloads.functions.ts` (265)
- `payments.functions.ts` (336)
- `validator.functions.ts` (317)
- `voice.functions.ts` (123)

Total: 330 files under `src/`.

## Database migrations (supabase/migrations)

- `20260803112241_e05715d1-6772-4397-9d7e-35c715073c78.sql`
- `20260803112300_88c44e49-4309-4949-9a20-164f48a3193d.sql`
- `20260803113420_7d0c5f3d-214c-4a4c-bfce-b56935593828.sql`
- `20260803114648_5b1a6a35-e101-4625-83a1-d58789fc477e.sql`
- `20260803115527_b1831707-87c4-483b-8bfe-382ddb6530cb.sql`
- `20260803123854_6ad03e4e-4c61-470f-b53f-fdd30ef2661c.sql`
- `20260803134640_e57512cf-9412-4b2e-8746-27b3c6cf4743.sql`
- `20260804102955_b4cd2a8b-cbc9-438b-93ff-8e095f40bbac.sql`
- `20260804103016_87f12641-0e2d-40ae-90f9-1f3aa1955c6f.sql`
- `20260804104635_d66b46e6-8ef4-4800-bba8-7b279f6b194c.sql`
- `20260805001913_900aa57d-5ee6-46fd-846f-2363497c324b.sql`
- `20260805001942_4c37534f-777a-4e92-ab1e-55edf9360868.sql`
- `20260805004947_71b4725d-055b-4fe1-91cc-1d3aa8614cfb.sql`
- `20260805005810_06085732-e5fe-46f6-b9bc-bd7bfd8a16a7.sql`
- `20260805012527_1e9c8811-ff52-4fa2-abfa-e49cffaf8a5f.sql`
- `20260805015733_a93408dd-620e-441a-b1dd-60c2b1286005.sql`
- `20260805020740_5a74972a-0fb4-4df9-865b-d6fbfccc0861.sql`
- `20260805112232_0819c70a-04cb-45bc-b7eb-10c65182e623.sql`
- `20260805113708_2a7d92d8-a76a-4d87-a8d3-2fba3188dc53.sql`
- `20260805121207_408e2bd3-2287-4e14-a7b1-ea47f208c553.sql`
- `20260807004751_30e84a14-57b4-49e6-9540-b5c4a3f8cbc6.sql`
- `20260812174608_094e0666-98c7-4e8a-8111-8fbcb5f28ab6.sql`
- `20260812180915_a7ecae33-f04e-4086-9e88-a233297e4ee3.sql`
- `20260812180928_1e60d3da-4a49-48b8-ba5a-5a45ed306159.sql`
- `20260812212317_0bee77ea-676c-4882-926d-c2ace337ec3b.sql`
- `20260905162706_9f24cd80-9fad-48ed-810d-c31b879da13a.sql`
- `20260905162731_4121f049-a3f6-4e8f-bd9b-cd1d549cd129.sql`
- `20260905162758_760bbb74-4995-4059-8cc2-83861ede7a00.sql`
- `20260905162828_cc74aafd-bd34-40dd-8900-cd71027e11db.sql`
- `20260906090000_fix_enterprise_plan_feature_wording.sql`
- `20270101090000_create_activation_tables.sql`
- `20270101190000_copilot_conversations_voice_usage.sql`

## Legacy / inert code (do not build on these)

- `src/integrations/lovable/` and `src/lib/mcp/` — Lovable-era leftovers; the deterministic demo-engine fallback in the AI provider also lives here conceptually: if the live Gemini call errors, a demo reply can be served. Treat any demo-engine output as a bug signal.
- `drizzle/` + `drizzle.config.ts` — Drizzle is present in the tree but NOT used at runtime; schema changes go through `supabase/migrations/`.
- Root `README.md` before 2027-01-01 was a homepage design brief (preserved in git history).
