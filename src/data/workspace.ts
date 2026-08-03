/** Demo-only workspace content. Nothing here is tied to a live account. */

export interface HealthCategory {
  label: string;
  score: number;
}

export const businessSnapshot = {
  businessName: "Northwind Studio",
  industry: "Creative services",
  stage: "Early traction",
  primaryGoal: "Launch the first paid offer",
};

export const healthCategories: HealthCategory[] = [
  { label: "Vision", score: 82 },
  { label: "Brand", score: 64 },
  { label: "Offer", score: 71 },
  { label: "Marketing", score: 48 },
  { label: "Sales", score: 55 },
  { label: "Automation", score: 33 },
  { label: "Operations", score: 60 },
];

export const healthScore = Math.round(
  healthCategories.reduce((sum, c) => sum + c.score, 0) / healthCategories.length,
);

export interface Milestone {
  label: string;
  description: string;
  assetId: string;
  progress: number;
}

export const roadmap: Milestone[] = [
  {
    label: "Business Vision",
    description: "Name the outcome your business exists to create.",
    assetId: "FW-005",
    progress: 100,
  },
  {
    label: "Customer Avatar",
    description: "Define exactly who the offer is for.",
    assetId: "PR-006",
    progress: 100,
  },
  {
    label: "Offer Builder",
    description: "Shape a priced, promise-led offer.",
    assetId: "WS-003",
    progress: 55,
  },
  {
    label: "Launch Plan",
    description: "Put a dated plan behind the offer.",
    assetId: "TP-003",
    progress: 0,
  },
  {
    label: "First Product",
    description: "Ship version one and collect feedback.",
    assetId: "FW-002",
    progress: 0,
  },
];

export interface GoalDefinition {
  id: string;
  title: string;
  description: string;
  defaultProgress: number;
}

export const goalOptions: GoalDefinition[] = [
  {
    id: "launch",
    title: "Launch My Business",
    description: "Go from idea to a live, named business with a defined offer.",
    defaultProgress: 45,
  },
  {
    id: "first-product",
    title: "Create My First Product",
    description: "Package your expertise into something people can buy today.",
    defaultProgress: 20,
  },
  {
    id: "first-customer",
    title: "Get My First Customer",
    description: "Build a simple outreach rhythm that produces real conversations.",
    defaultProgress: 10,
  },
  {
    id: "ten-k",
    title: "Reach $10,000/Month",
    description: "Price with confidence and build a repeatable revenue engine.",
    defaultProgress: 0,
  },
  {
    id: "automate",
    title: "Automate My Business",
    description: "Document the work once, then hand the repeats to AI workflows.",
    defaultProgress: 5,
  },
];

export const coachSuggestions = [
  { label: "Continue your roadmap", detail: "Offer Builder is 55% complete.", to: "/dashboard" },
  { label: "Improve pricing", detail: "Open the Pricing Worksheet.", to: "/vault" },
  { label: "Build marketing content", detail: "Use the Content Engine prompts.", to: "/vault" },
  { label: "Generate AI prompts", detail: "Browse the Prompt Library.", to: "/vault" },
  { label: "Review your business systems", detail: "Three guided systems available.", to: "/business-systems" },
] as const;

export const downloads = [
  { id: "WS-003", when: "Yesterday" },
  { id: "TP-001", when: "3 days ago" },
  { id: "PR-001", when: "Last week" },
];

export const recentlyViewed = ["FW-001", "PR-006", "WS-001", "TP-003"];
