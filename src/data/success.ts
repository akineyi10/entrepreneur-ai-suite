/**
 * Static catalogues for the Customer Success & Retention layer.
 * Content lives in code; member state lives in the backend.
 */

export interface OptionCard {
  id: string;
  title: string;
  description: string;
}

export const memberRoles: OptionCard[] = [
  { id: "entrepreneur", title: "Entrepreneur", description: "Building a business from an idea or early traction." },
  { id: "freelancer", title: "Freelancer", description: "Selling your skills directly to clients." },
  { id: "creator", title: "Creator", description: "Growing an audience and monetising content." },
  { id: "consultant", title: "Consultant", description: "Advising clients and packaging your expertise." },
  { id: "small-business", title: "Small Business Owner", description: "Running an established local or online business." },
  { id: "professional", title: "Professional", description: "Applying AI inside your role or career." },
];

export const primaryGoals: OptionCard[] = [
  { id: "start-a-business", title: "Start a Business", description: "Turn an idea into a named offer and a launch plan." },
  { id: "grow-revenue", title: "Grow Revenue", description: "Price with confidence and build a repeatable sales rhythm." },
  { id: "build-my-brand", title: "Build My Brand", description: "Become visible, credible and recognisable in your niche." },
  { id: "automate-your-business", title: "Automate My Business", description: "Hand the repeats to systems and AI workflows." },
  { id: "learn-ai", title: "Learn AI", description: "Get fluent with practical prompting and AI workflows." },
  { id: "improve-productivity", title: "Improve Productivity", description: "Reclaim hours every week with better systems." },
];

export const experienceLevels: OptionCard[] = [
  { id: "beginner", title: "Beginner", description: "New to AI tools and business systems." },
  { id: "intermediate", title: "Intermediate", description: "Comfortable with the basics, ready to go deeper." },
  { id: "advanced", title: "Advanced", description: "Running systems already — here to optimise and scale." },
];

export interface RoadmapStep {
  label: string;
  assetId: string;
  detail: string;
}

const ROADMAPS: Record<string, RoadmapStep[]> = {
  "start-a-business": [
    { label: "Set the vision", assetId: "FW-005", detail: "Name the outcome your business exists to create." },
    { label: "Define the customer", assetId: "PR-006", detail: "Get specific about who the offer is for." },
    { label: "Build the offer", assetId: "WS-003", detail: "Shape a priced, promise-led offer." },
    { label: "Plan the launch", assetId: "TP-003", detail: "Put a dated plan behind the offer." },
  ],
  "grow-revenue": [
    { label: "Sharpen the offer", assetId: "FW-006", detail: "Tighten problem, proof and pricing." },
    { label: "Price it properly", assetId: "PR-005", detail: "Set a price you can defend." },
    { label: "Plan the revenue", assetId: "WS-002", detail: "Model the months ahead." },
    { label: "Run the sales rhythm", assetId: "PR-002", detail: "A weekly cadence of real conversations." },
  ],
  "build-my-brand": [
    { label: "Climb the authority ladder", assetId: "FW-008", detail: "Move from unknown to recognised." },
    { label: "Start the content engine", assetId: "FW-009", detail: "Research, create, publish, repurpose." },
    { label: "Define the vision", assetId: "FW-005", detail: "Anchor the brand in a clear outcome." },
    { label: "Package the offer", assetId: "WS-003", detail: "Give the audience something to buy." },
  ],
  "automate-your-business": [
    { label: "Map what drains the week", assetId: "FW-003", detail: "Simplify before you automate." },
    { label: "Measure and improve", assetId: "FW-007", detail: "Close the loop on what you ship." },
    { label: "Document the repeats", assetId: "WS-001", detail: "Write the process once." },
    { label: "Build the prompts", assetId: "FW-004", detail: "Turn processes into reliable AI prompts." },
  ],
  "learn-ai": [
    { label: "Learn PROMPT+", assetId: "FW-004", detail: "The prompting method everything else builds on." },
    { label: "Assess, implement, measure", assetId: "FW-001", detail: "Apply AI where it actually pays back." },
    { label: "Practise with prompts", assetId: "PR-001", detail: "Run a real planning session with AI." },
    { label: "Systemise the wins", assetId: "WS-001", detail: "Turn one-off results into a process." },
  ],
  "improve-productivity": [
    { label: "Simplify first", assetId: "FW-003", detail: "Cut the work that shouldn't exist." },
    { label: "Build the momentum loop", assetId: "FW-007", detail: "Plan, execute, measure, improve." },
    { label: "Write the process", assetId: "WS-001", detail: "Make the work repeatable." },
    { label: "Automate the repeats", assetId: "FW-004", detail: "Hand the routine work to AI." },
  ],
};

/** Builds a personalised roadmap from the onboarding answers. */
export function buildRoadmap(goalId: string | null, experience: string | null): RoadmapStep[] {
  const base = ROADMAPS[goalId ?? ""] ?? ROADMAPS["start-a-business"]!;
  if (experience === "advanced") return base.slice(1).concat(base.slice(0, 1));
  return base;
}

/* ------------------------------------------------------------------ journey */

export interface JourneyDay {
  day: number;
  id: string;
  title: string;
  task: string;
  assetId: string;
  estimatedTime: string;
}

export const journeyDays: JourneyDay[] = [
  { day: 1, id: "day-1", title: "Business Vision", task: "Write the one-sentence outcome your business creates.", assetId: "FW-005", estimatedTime: "25 min" },
  { day: 2, id: "day-2", title: "Customer Avatar", task: "Describe the one person your offer is built for.", assetId: "PR-006", estimatedTime: "30 min" },
  { day: 3, id: "day-3", title: "Offer Builder", task: "Turn the promise into a priced, buyable offer.", assetId: "WS-003", estimatedTime: "45 min" },
  { day: 4, id: "day-4", title: "Marketing Plan", task: "Choose one channel and a weekly publishing rhythm.", assetId: "FW-009", estimatedTime: "35 min" },
  { day: 5, id: "day-5", title: "Sales System", task: "Define how a conversation becomes a customer.", assetId: "WS-002", estimatedTime: "40 min" },
  { day: 6, id: "day-6", title: "Automation", task: "Pick the three repeats you will hand to AI.", assetId: "FW-003", estimatedTime: "35 min" },
  { day: 7, id: "day-7", title: "Launch Checklist", task: "Set the date and work the checklist.", assetId: "TP-003", estimatedTime: "30 min" },
];

export const JOURNEY_ENTITY = "journey";

/* ------------------------------------------------------------- achievements */

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  hint: string;
}

export const achievements: AchievementDefinition[] = [
  { id: "welcome-aboard", title: "Welcome Aboard", description: "You finished onboarding and set your direction.", hint: "Complete the guided onboarding." },
  { id: "first-asset", title: "First Asset Completed", description: "You worked an asset all the way through.", hint: "Take any vault asset to 100%." },
  { id: "first-system", title: "First Business System Started", description: "You began a guided business system.", hint: "Start any business system." },
  { id: "first-product", title: "First Product Finished", description: "You completed every asset in a product you own.", hint: "Finish a product in My Library." },
  { id: "weekly-streak", title: "Weekly Streak", description: "You made progress on five separate days.", hint: "Show up five days." },
  { id: "business-builder", title: "Business Builder", description: "Ten assets completed — the systems are real now.", hint: "Complete ten assets." },
  { id: "early-supporter", title: "Early Supporter", description: "You backed the Hub with your first purchase.", hint: "Own a premium product." },
];

/* -------------------------------------------------------------------- help */

export const faqs = [
  { q: "Where do I start?", a: "Finish the guided onboarding, then run the 7-Day Success Journey. It sequences the frameworks, worksheets and prompts in the order they actually work." },
  { q: "What is the Master Asset Vault?", a: "Every framework, worksheet, prompt, template and diagram in one searchable place. Free assets are open to all members; premium assets unlock with the product that contains them." },
  { q: "Do I keep what I buy?", a: "Yes. Purchases are lifetime with free updates inside the same major version, and everything lives in My Library." },
  { q: "How does the AI Copilot work?", a: "It reads your goals, progress and favourites and points to the next asset that unblocks you. It never invents content outside your vault." },
  { q: "Can I change my goal later?", a: "Any time. Update it in Goals or Preferences and the dashboard, roadmap and recommendations re-sequence immediately." },
  { q: "How do I get support?", a: "Use the Contact Support form in the Success Center. Include the page and what you expected to happen." },
];

export const notificationCategories = [
  { id: "product_update", label: "Product updates" },
  { id: "new_asset", label: "New assets" },
  { id: "milestone", label: "Milestones" },
  { id: "achievement", label: "Achievements" },
  { id: "recommendation", label: "Recommendations" },
] as const;

export type NotificationCategory = (typeof notificationCategories)[number]["id"];