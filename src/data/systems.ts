import { getAsset, type Asset } from "./assets";
import type { Difficulty } from "./asset-meta";

export interface SystemStep {
  label: string;
  assetId: string;
}

export interface BusinessSystem {
  slug: string;
  title: string;
  summary: string;
  outcome: string;
  difficulty: Difficulty;
  estimatedTime: string;
  /** Demo-only progress percentage. */
  progress: number;
  steps: SystemStep[];
}

/** Demo-only content. Nothing here is tied to a live account. */
export const businessSystems: BusinessSystem[] = [
  {
    slug: "start-a-business",
    title: "Start a Business",
    summary:
      "Go from a rough idea to a defined offer, a named customer, and a launch plan you can actually execute.",
    outcome: "A validated offer and a dated launch plan.",
    difficulty: "Beginner",
    estimatedTime: "6–8 hours",
    progress: 35,
    steps: [
      { label: "BUILD Framework", assetId: "FW-002" },
      { label: "Business Vision Canvas", assetId: "FW-005" },
      { label: "Customer Avatar", assetId: "PR-006" },
      { label: "Offer Builder", assetId: "WS-003" },
      { label: "Launch Planner", assetId: "TP-003" },
      { label: "Business Planning Prompt Pack", assetId: "PR-001" },
    ],
  },
  {
    slug: "grow-revenue",
    title: "Grow Revenue",
    summary:
      "Sharpen your offer, price it with confidence, and build a repeatable sales rhythm you can measure weekly.",
    outcome: "A priced offer and a revenue plan you review every week.",
    difficulty: "Intermediate",
    estimatedTime: "5–7 hours",
    progress: 15,
    steps: [
      { label: "OFFER Blueprint", assetId: "FW-006" },
      { label: "Pricing Worksheet", assetId: "PR-005" },
      { label: "Revenue Planner", assetId: "WS-002" },
      { label: "Sales Prompt Collection", assetId: "PR-002" },
      { label: "Revenue Dashboard", assetId: "DG-004" },
    ],
  },
  {
    slug: "automate-your-business",
    title: "Automate Your Business",
    summary:
      "Find the work that drains your week, document it once, and hand the repeatable parts to AI workflows.",
    outcome: "Documented SOPs and two live AI workflows.",
    difficulty: "Advanced",
    estimatedTime: "4–6 hours",
    progress: 0,
    steps: [
      { label: "AI Workflow Planner", assetId: "WS-001" },
      { label: "Automation Framework", assetId: "FW-001" },
      { label: "SOP Template", assetId: "TP-001" },
      { label: "Productivity Dashboard", assetId: "DG-002" },
      { label: "Automation Prompt Collection", assetId: "PR-003" },
    ],
  },
];

export function stepAsset(step: SystemStep): Asset | undefined {
  return getAsset(step.assetId);
}

export function getSystem(slug: string): BusinessSystem | undefined {
  return businessSystems.find((s) => s.slug === slug);
}

export interface GoalCard {
  title: string;
  description: string;
  system: string;
}

export const goals: GoalCard[] = [
  {
    title: "Start a Business",
    description: "Turn an idea into a defined offer with a launch plan.",
    system: "start-a-business",
  },
  {
    title: "Grow Revenue",
    description: "Price with confidence and build a repeatable sales rhythm.",
    system: "grow-revenue",
  },
  {
    title: "Automate Work",
    description: "Hand repetitive weekly work to documented AI workflows.",
    system: "automate-your-business",
  },
  {
    title: "Scale Operations",
    description: "Document systems so delivery no longer depends on you.",
    system: "automate-your-business",
  },
  {
    title: "Build Your Brand",
    description: "Publish with authority using a repeatable content engine.",
    system: "grow-revenue",
  },
];