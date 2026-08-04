/**
 * Growth engine demo data. Everything here is provider-agnostic: sequences,
 * calendars, and experiments describe *what* should happen, so a real email or
 * analytics provider can be attached later without touching the UI.
 */

/* ------------------------------------------------------------ lead magnets */

export interface LeadMagnet {
  slug: string;
  /** Matching free product slug in the commerce catalogue. */
  productSlug: string;
  route: string;
  eyebrow: string;
  title: string;
  promise: string;
  description: string;
  bullets: string[];
  sequenceId: string;
}

export const leadMagnets: LeadMagnet[] = [
  {
    slug: "quickstart-kit",
    productSlug: "quickstart-kit",
    route: "/free-kit",
    eyebrow: "Free download",
    title: "AI Business QuickStart Kit™",
    promise: "Everything you need to start building with AI this week.",
    description:
      "Starter frameworks, worksheets, and AI prompts, added straight to your library — no payment details required.",
    bullets: [
      "Core frameworks to structure your first system",
      "Worksheets that turn ideas into decisions",
      "AI companion prompts for every step",
    ],
    sequenceId: "welcome",
  },
  {
    slug: "prompt-pack",
    productSlug: "prompt-library",
    route: "/prompt-pack",
    eyebrow: "Free prompt pack",
    title: "The Free AI Prompt Pack",
    promise: "100+ business prompts written in the PROMPT+ structure.",
    description:
      "Marketing, sales, operations, and strategy prompts you can run today — organised by workflow inside the Master Asset Vault.",
    bullets: [
      "Every prompt uses the PROMPT+ structure",
      "Filter by workflow, not by tool",
      "Copy, adapt, and save your own versions",
    ],
    sequenceId: "welcome",
  },
  {
    slug: "vision-worksheet",
    productSlug: "vision-worksheet",
    route: "/vision-worksheet",
    eyebrow: "Free worksheet",
    title: "Business Vision Worksheet™",
    promise: "Turn a vague idea into a one-page vision you can act on.",
    description:
      "A guided worksheet built on the VISION Matrix™: who you serve, the outcome you create, the offer that delivers it, and your first 30 days.",
    bullets: [
      "One-page vision canvas",
      "Guided VISION Matrix™ prompts",
      "AI companion prompt for refinement",
    ],
    sequenceId: "welcome",
  },
];

export function findLeadMagnet(slug: string) {
  return leadMagnets.find((m) => m.slug === slug);
}

/* ---------------------------------------------------------- email sequences */

export type EmailTrigger =
  | "Signup"
  | "Lead magnet claimed"
  | "Schedule"
  | "Product release"
  | "Asset release"
  | "Checkout abandoned";

export type EmailStatus = "Live" | "Draft" | "Planned";

export interface EmailStep {
  offset: string;
  subject: string;
  purpose: string;
  cta: string;
}

export interface EmailSequence {
  id: string;
  name: string;
  trigger: EmailTrigger;
  audience: string;
  status: EmailStatus;
  goal: string;
  steps: EmailStep[];
}

export const emailSequences: EmailSequence[] = [
  {
    id: "welcome",
    name: "Welcome sequence",
    trigger: "Signup",
    audience: "Every new account",
    status: "Live",
    goal: "Get the member into the Vault and claiming their free kit within 48 hours.",
    steps: [
      { offset: "Immediately", subject: "Your AI Business Hub account is ready", purpose: "Deliver the free kit and set expectations.", cta: "Open My Library" },
      { offset: "Day 1", subject: "Start here: the A.I.M. Framework™", purpose: "First meaningful win inside the Vault.", cta: "Open the framework" },
      { offset: "Day 3", subject: "Pick the system that matches your goal", purpose: "Route to Business Systems by stated goal.", cta: "Choose a system" },
    ],
  },
  {
    id: "onboarding-7day",
    name: "7-day onboarding sequence",
    trigger: "Lead magnet claimed",
    audience: "Members who claimed a free product",
    status: "Live",
    goal: "Mirror the in-app 7-Day Journey so progress continues in the inbox.",
    steps: [
      { offset: "Day 1", subject: "Day 1 — Define what you're building", purpose: "Vision worksheet task.", cta: "Start day 1" },
      { offset: "Day 2", subject: "Day 2 — Audit your AI opportunities", purpose: "Opportunity audit task.", cta: "Start day 2" },
      { offset: "Day 3", subject: "Day 3 — Shape your offer", purpose: "Offer clarity task.", cta: "Start day 3" },
      { offset: "Day 4", subject: "Day 4 — Build your first prompt system", purpose: "PROMPT+ task.", cta: "Open Prompt Builder" },
      { offset: "Day 5", subject: "Day 5 — Document one process", purpose: "Process documentation task.", cta: "Start day 5" },
      { offset: "Day 6", subject: "Day 6 — Plan your next 90 days", purpose: "Quarterly planning task.", cta: "Start day 6" },
      { offset: "Day 7", subject: "Day 7 — Review and lock your system", purpose: "Weekly review + achievement.", cta: "Open your review" },
    ],
  },
  {
    id: "weekly-digest",
    name: "Weekly digest",
    trigger: "Schedule",
    audience: "Members with weekly review emails enabled",
    status: "Live",
    goal: "Weekly momentum: progress snapshot, next step, and one new asset.",
    steps: [
      { offset: "Every Monday 08:00", subject: "Your week in the Hub", purpose: "Health score, progress, and the single next step.", cta: "Open weekly review" },
    ],
  },
  {
    id: "product-updates",
    name: "Product updates",
    trigger: "Product release",
    audience: "Owners of the released product",
    status: "Live",
    goal: "Tell owners what changed and pull them back into the product.",
    steps: [
      { offset: "On publish", subject: "{{product}} {{version}} is live", purpose: "Release notes and what to do next.", cta: "See what changed" },
    ],
  },
  {
    id: "new-releases",
    name: "New release announcements",
    trigger: "Asset release",
    audience: "Members who opted into new asset alerts",
    status: "Draft",
    goal: "Announce newly published Vault assets to interested members.",
    steps: [
      { offset: "On publish", subject: "New in the Vault: {{asset}}", purpose: "Single-asset announcement with use case.", cta: "Open the asset" },
    ],
  },
  {
    id: "abandoned-checkout",
    name: "Abandoned checkout reminder",
    trigger: "Checkout abandoned",
    audience: "Signed-in members with an incomplete checkout",
    status: "Planned",
    goal: "Recover incomplete checkouts with a reminder and an objection answer.",
    steps: [
      { offset: "1 hour", subject: "You left {{product}} behind", purpose: "Gentle reminder with a resume link.", cta: "Resume checkout" },
      { offset: "24 hours", subject: "Questions about {{product}}?", purpose: "Answer the top objection, offer support.", cta: "Read the FAQ" },
    ],
  },
];

/* ----------------------------------------------------------------- referral */

export const referralProgram = {
  rewardLabel: "$25 credit",
  friendReward: "20% off their first purchase",
  cookieWindowDays: 60,
  payoutThreshold: "$50",
};

export const referralActivity = [
  { id: "r1", friend: "A. Okafor", status: "Purchased", reward: "$25 credit", date: "2026-03-18" },
  { id: "r2", friend: "M. Silva", status: "Signed up", reward: "Pending", date: "2026-03-22" },
  { id: "r3", friend: "J. Weber", status: "Clicked", reward: "—", date: "2026-03-25" },
  { id: "r4", friend: "K. Patel", status: "Purchased", reward: "$25 credit", date: "2026-03-29" },
] as const;

export const affiliateTiers = [
  { name: "Partner", requirement: "0–9 sales / quarter", commission: "20%", payout: "Monthly" },
  { name: "Pro partner", requirement: "10–29 sales / quarter", commission: "30%", payout: "Monthly" },
  { name: "Elite partner", requirement: "30+ sales / quarter", commission: "40%", payout: "Twice monthly" },
];

export const affiliateCommissionDemo = [
  { month: "Nov", value: 180 },
  { month: "Dec", value: 320 },
  { month: "Jan", value: 410 },
  { month: "Feb", value: 560 },
  { month: "Mar", value: 720 },
];

/* ----------------------------------------------------------- social content */

export const socialPlatforms = [
  "TikTok",
  "Instagram",
  "YouTube",
  "LinkedIn",
  "X",
  "Pinterest",
] as const;
export type SocialPlatform = (typeof socialPlatforms)[number];

export const socialStatuses = ["Draft", "Scheduled", "Published"] as const;
export type SocialStatus = (typeof socialStatuses)[number];

export interface SocialPost {
  id: string;
  title: string;
  hook: string;
  platforms: SocialPlatform[];
  status: SocialStatus;
  date: string;
  campaign: string;
  owner: string;
}

export const socialCalendar: SocialPost[] = [
  { id: "sp-1", title: "A.I.M. Framework in 60 seconds", hook: "Most AI advice skips the assess step.", platforms: ["TikTok", "Instagram"], status: "Published", date: "2026-03-16", campaign: "Framework spotlight", owner: "Editorial" },
  { id: "sp-2", title: "PROMPT+ breakdown carousel", hook: "Six slots. Every prompt. Every time.", platforms: ["Instagram", "LinkedIn"], status: "Published", date: "2026-03-19", campaign: "Prompt pack launch", owner: "AI team" },
  { id: "sp-3", title: "30-day launch cadence", hook: "Week one is not building. It's clarity.", platforms: ["YouTube", "LinkedIn"], status: "Scheduled", date: "2026-04-02", campaign: "Launch Kit", owner: "Launch team" },
  { id: "sp-4", title: "Free prompt pack announcement", hook: "100+ prompts, zero cost, one library.", platforms: ["TikTok", "X", "Pinterest"], status: "Scheduled", date: "2026-04-05", campaign: "Prompt pack launch", owner: "Growth" },
  { id: "sp-5", title: "Weekly review ritual", hook: "20 minutes on Monday beats 4 hours on Friday.", platforms: ["LinkedIn", "X"], status: "Draft", date: "2026-04-09", campaign: "Retention", owner: "Growth" },
  { id: "sp-6", title: "Automate the boring middle", hook: "Judgment at the edges. Automation in the middle.", platforms: ["YouTube", "Instagram"], status: "Draft", date: "2026-04-14", campaign: "Automation system", owner: "Ops" },
];

export const contentIdeas = [
  { id: "ci-1", idea: "Before/after of a documented process turned into an AI workflow", pillar: "Automation", format: "Short video" },
  { id: "ci-2", idea: "One worksheet, three businesses: same framework, different answers", pillar: "Frameworks", format: "Carousel" },
  { id: "ci-3", idea: "Common prompt mistakes that waste an hour a day", pillar: "AI prompting", format: "Short video" },
  { id: "ci-4", idea: "Founder teardown: first 30 days inside the Hub", pillar: "Proof", format: "Long form" },
  { id: "ci-5", idea: "Pin series: one framework per pin, linked to the guide", pillar: "Frameworks", format: "Pinterest series" },
  { id: "ci-6", idea: "Weekly review template walkthrough", pillar: "Retention", format: "Live" },
];

export const campaignTemplates = [
  {
    id: "ct-1",
    name: "Lead magnet launch",
    cadence: "7 days",
    channels: "TikTok, Instagram, LinkedIn, email",
    beats: ["Teaser hook", "Problem post", "Proof / demo", "Launch post", "FAQ reply", "Last-call post", "Recap + next magnet"],
  },
  {
    id: "ct-2",
    name: "Framework spotlight",
    cadence: "5 days",
    channels: "Instagram, YouTube, blog",
    beats: ["Framework name reveal", "Step-by-step carousel", "Applied example", "Common mistake", "Link to full guide"],
  },
  {
    id: "ct-3",
    name: "Product release",
    cadence: "3 days",
    channels: "Email, LinkedIn, X",
    beats: ["What changed", "Why it matters", "Owner walkthrough"],
  },
];

/* -------------------------------------------------------- growth analytics */

export const trafficTrend = [
  { label: "Wk 1", value: 1840 },
  { label: "Wk 2", value: 2130 },
  { label: "Wk 3", value: 2460 },
  { label: "Wk 4", value: 2290 },
  { label: "Wk 5", value: 2980 },
  { label: "Wk 6", value: 3410 },
  { label: "Wk 7", value: 3870 },
  { label: "Wk 8", value: 4320 },
];

export const leadTrend = [
  { label: "Wk 1", value: 96 },
  { label: "Wk 2", value: 121 },
  { label: "Wk 3", value: 148 },
  { label: "Wk 4", value: 139 },
  { label: "Wk 5", value: 187 },
  { label: "Wk 6", value: 214 },
  { label: "Wk 7", value: 251 },
  { label: "Wk 8", value: 289 },
];

export const funnelStages = [
  { label: "Visitors", value: 4320 },
  { label: "Lead magnet views", value: 1610 },
  { label: "Signups", value: 289 },
  { label: "Activated", value: 174 },
  { label: "Customers", value: 41 },
];

export const topLandingPages = [
  { label: "/free-kit", value: 1240, hint: "18.4% signup rate" },
  { label: "/prompt-pack", value: 980, hint: "16.1% signup rate" },
  { label: "/resources/prompt-plus-method", value: 720, hint: "6.8% signup rate" },
  { label: "/vision-worksheet", value: 615, hint: "21.2% signup rate" },
  { label: "/store/starter-system", value: 430, hint: "4.2% purchase rate" },
];

export const channelMix = [
  { label: "Organic search", value: 38 },
  { label: "TikTok", value: 22 },
  { label: "Instagram", value: 16 },
  { label: "Email", value: 14 },
  { label: "Referral", value: 10 },
];

export const referralPerformance = [
  { label: "Invites sent", value: 412 },
  { label: "Signups", value: 96 },
  { label: "Customers", value: 23 },
  { label: "Credit issued", value: 575 },
];

/* --------------------------------------------------------- optimization ops */

export interface CtaConfig {
  id: string;
  placement: string;
  label: string;
  to: string;
  status: "Active" | "Paused";
  clickRate: string;
}

export const ctaLibrary: CtaConfig[] = [
  { id: "cta-1", placement: "Homepage hero", label: "Get started free", to: "/register", status: "Active", clickRate: "9.4%" },
  { id: "cta-2", placement: "Resources article footer", label: "Claim the free prompt pack", to: "/prompt-pack", status: "Active", clickRate: "6.1%" },
  { id: "cta-3", placement: "Vault empty state", label: "Explore Business Systems", to: "/business-systems", status: "Active", clickRate: "12.8%" },
  { id: "cta-4", placement: "Store product page", label: "Compare bundles", to: "/store", status: "Paused", clickRate: "3.2%" },
];

export const bannerLibrary = [
  { id: "bn-1", message: "Free Prompt Pack — 100+ business prompts, added to your library instantly.", audience: "Signed-out visitors", status: "Active" as const },
  { id: "bn-2", message: "Starter System™ v1.4 is live with refreshed automation templates.", audience: "Members", status: "Scheduled" as const },
  { id: "bn-3", message: "Referral program: give 20%, get $25 credit.", audience: "Customers", status: "Draft" as const },
];

export const featureAnnouncements = [
  { id: "fa-1", title: "Weekly Business Review", date: "2026-03-02", summary: "Automatic Monday snapshot of progress, health score, and next step." },
  { id: "fa-2", title: "AI Copilot insights", date: "2026-02-18", summary: "Context-aware recommendations from your workspace activity." },
  { id: "fa-3", title: "Collections", date: "2026-01-27", summary: "Curated bundles of assets grouped by outcome." },
];

export const experiments = [
  { id: "ex-1", name: "Hero headline", hypothesis: "Outcome-led headline beats feature-led.", variants: ["Work smarter, build faster", "The operating system for AI-first founders"], metric: "Signup rate", status: "Running" as const },
  { id: "ex-2", name: "Lead magnet form", hypothesis: "Single-field email form converts better than name + email.", variants: ["Email only", "Name + email"], metric: "Lead conversion", status: "Running" as const },
  { id: "ex-3", name: "Store pricing layout", hypothesis: "Bundle comparison increases purchase rate.", variants: ["Grid", "Comparison table"], metric: "Purchase rate", status: "Planned" as const },
];