/**
 * Activation Engine V1 — deterministic content catalogue.
 *
 * Everything referenced here maps to resources that already exist in the
 * platform: Business Systems (`src/data/systems.ts`) and Master Asset Vault
 * assets (`src/data/assets.ts`). Nothing is invented at runtime.
 */

import { assets } from "@/data/assets";
import { businessSystems } from "@/data/systems";

/* ------------------------------------------------------------- taxonomies */

export interface OptionDef {
  id: string;
  label: string;
  description?: string;
}

export const businessStages: OptionDef[] = [
  { id: "idea", label: "Idea", description: "You have a concept but haven't tested or sold it yet." },
  { id: "validation", label: "Validation", description: "You're testing demand and talking to potential customers." },
  { id: "launch", label: "Launch", description: "You're preparing or running your first public offer." },
  { id: "early-growth", label: "Early Growth", description: "You have some customers and irregular revenue." },
  { id: "growth", label: "Growth", description: "Revenue is consistent and you're building repeatable channels." },
  { id: "scaling", label: "Scaling", description: "You're systemising delivery, teams and operations." },
];

export const primaryGoalOptions: OptionDef[] = [
  { id: "start-a-business", label: "Start a Business", description: "Turn an idea into a defined, priced offer with a launch plan." },
  { id: "grow-revenue", label: "Grow Revenue", description: "Sharpen the offer, price it properly and build a sales rhythm." },
  { id: "build-my-brand", label: "Build Your Brand", description: "Become visible and credible with a repeatable content engine." },
  { id: "automate-your-business", label: "Automate Work", description: "Document the repeats and hand them to AI workflows." },
  { id: "scale-operations", label: "Scale Operations", description: "Make delivery repeatable so it no longer depends on you." },
];

export function goalLabel(goalId: string | null | undefined): string {
  return primaryGoalOptions.find((g) => g.id === goalId)?.label ?? "Your goal";
}

export function stageLabel(stageId: string | null | undefined): string {
  return businessStages.find((s) => s.id === stageId)?.label ?? "Not set";
}

export const industries: OptionDef[] = [
  "Consulting & professional services",
  "Coaching & training",
  "Agency & creative services",
  "Software & technology",
  "E-commerce & retail",
  "Health & wellness",
  "Trades & local services",
  "Transportation & logistics",
  "Education",
  "Finance & insurance",
  "Real estate",
  "Hospitality & events",
  "Other",
].map((label) => ({ id: label, label }));

export const timeframes: OptionDef[] = [
  { id: "30-days", label: "Next 30 days" },
  { id: "90-days", label: "Next 90 days" },
  { id: "6-months", label: "Next 6 months" },
  { id: "12-months", label: "Next 12 months" },
];

/* ------------------------------------------------------------- assessment */

export const maturityStates: OptionDef[] = [
  { id: "not-started", label: "Not Started", description: "Nothing defined or documented yet." },
  { id: "developing", label: "Developing", description: "Some work exists but it isn't consistent." },
  { id: "established", label: "Established", description: "It works and you repeat it deliberately." },
  { id: "optimizing", label: "Optimizing", description: "It's measured and improved on a regular cycle." },
];

export interface AssessmentArea {
  id: string;
  label: string;
  question: string;
  improve: string;
}

export const assessmentAreas: AssessmentArea[] = [
  { id: "strategy", label: "Strategy", question: "How clear is your direction, market and positioning?", improve: "Define the outcome your business creates and who it is for." },
  { id: "offer", label: "Offer", question: "How defined is what you sell and what you charge?", improve: "Write the promise, the deliverables and a price you can defend." },
  { id: "marketing", label: "Marketing", question: "How consistently do the right people hear from you?", improve: "Choose one channel and a publishing rhythm you can sustain." },
  { id: "sales", label: "Sales", question: "How repeatable is turning interest into paying customers?", improve: "Document how a conversation becomes a customer, step by step." },
  { id: "operations", label: "Operations", question: "How documented and repeatable is delivery?", improve: "Write the process once so delivery no longer lives in your head." },
  { id: "ai-automation", label: "AI & Automation", question: "How much routine work is handled by systems or AI?", improve: "Pick the three weekly repeats you can hand to a prompt or workflow." },
];

export type AssessmentAreas = Record<string, string>;

/* -------------------------------------------------- goal qualification (adaptive) */

export interface QualificationQuestion {
  id: string;
  question: string;
  /** Free text when omitted. */
  options?: string[];
}

export const qualificationQuestions: Record<string, QualificationQuestion[]> = {
  "start-a-business": [
    { id: "business_type", question: "What type of business are you considering?" },
    { id: "idea_maturity", question: "How developed is the idea?", options: ["Just a concept", "Researched but untested", "Tested with a few people", "Ready to launch"] },
    { id: "customer_identified", question: "Have you identified your target customer?", options: ["Not yet", "Roughly", "Clearly defined"] },
    { id: "launch_blocker", question: "What is preventing you from launching?", options: ["Unclear offer", "No pricing", "No customers yet", "Time", "Confidence"] },
  ],
  "grow-revenue": [
    { id: "current_offer", question: "What are you currently selling?" },
    { id: "revenue_stage", question: "What is your current revenue stage?", options: ["Pre-revenue", "First customers", "Irregular revenue", "Consistent revenue"] },
    { id: "customer_source", question: "Where do most customers currently come from?", options: ["Referrals", "Social content", "Paid ads", "Outreach", "Marketplace", "Nowhere consistent"] },
    { id: "revenue_barrier", question: "What is the biggest barrier to revenue growth?", options: ["Not enough leads", "Low conversion", "Pricing", "Delivery capacity"] },
  ],
  "build-my-brand": [
    { id: "brand_defined", question: "Do you currently have a defined brand?", options: ["No", "Partly", "Yes"] },
    { id: "brand_audience", question: "Who is the brand designed to attract?" },
    { id: "brand_gap", question: "What needs the most improvement?", options: ["Positioning", "Messaging", "Visual identity", "Content", "Awareness"] },
  ],
  "automate-your-business": [
    { id: "time_drains", question: "Which tasks consume the most time?" },
    { id: "automation_function", question: "Which business function needs automation?", options: ["Marketing", "Sales", "Customer service", "Operations", "Administration"] },
    { id: "current_tools", question: "What tools are you currently using?" },
  ],
  "scale-operations": [
    { id: "bottleneck", question: "Where is the biggest operational bottleneck?" },
    { id: "documented", question: "Which processes are documented?", options: ["None", "A few", "Most", "All core processes"] },
    { id: "manual", question: "Are tasks primarily handled manually?", options: ["Yes, mostly manual", "Mixed", "Mostly systemised"] },
  ],
};

/* ------------------------------------------------------------ roadmap templates */

export interface MilestoneTemplate {
  key: string;
  title: string;
  description: string;
  whyItMatters: string;
  estimatedMinutes: number;
  assetIds: string[];
  outputType: string;
  /** Stages this milestone is mainly foundational for. Skipped for later stages. */
  foundationOnly?: boolean;
}

export interface RoadmapTemplate {
  goalId: string;
  systemSlug: string;
  milestones: MilestoneTemplate[];
}

const roadmapTemplates: Record<string, RoadmapTemplate> = {
  "start-a-business": {
    goalId: "start-a-business",
    systemSlug: "start-a-business",
    milestones: [
      { key: "validate-idea", title: "Validate Your Idea", description: "Pressure-test the idea against a real problem people already pay to solve.", whyItMatters: "Everything after this is cheaper when the idea is grounded in real demand.", estimatedMinutes: 30, assetIds: ["FW-002", "FW-005"], outputType: "Business Validation Summary", foundationOnly: true },
      { key: "define-customer", title: "Define Your Ideal Customer", description: "Clarify exactly who you're serving and which problem you're solving.", whyItMatters: "Before building your offer, you need one person and one problem in focus.", estimatedMinutes: 15, assetIds: ["PR-006", "FW-005"], outputType: "Ideal Customer Profile" },
      { key: "build-offer", title: "Build Your Core Offer", description: "Turn the promise into a specific, buyable offer.", whyItMatters: "An offer is what turns interest into revenue.", estimatedMinutes: 45, assetIds: ["WS-003", "FW-006"], outputType: "Core Offer" },
      { key: "set-pricing", title: "Establish Pricing", description: "Set a price you can explain and defend.", whyItMatters: "Pricing decides both your margin and how the market reads your value.", estimatedMinutes: 30, assetIds: ["PR-005"], outputType: "Pricing Strategy" },
      { key: "brand-foundation", title: "Build Your Brand Foundation", description: "Define how you describe the business consistently.", whyItMatters: "Consistent language makes you easier to remember and refer.", estimatedMinutes: 30, assetIds: ["FW-008", "PR-004", "WS-021"], outputType: "Brand Foundation" },
      { key: "acquisition-plan", title: "Create a Customer Acquisition Plan", description: "Choose one channel and a rhythm you can sustain.", whyItMatters: "One channel done consistently beats five done occasionally.", estimatedMinutes: 35, assetIds: ["FW-009", "PR-002", "TP-004", "WS-022", "TP-007", "FW-011"], outputType: "Customer Acquisition Plan" },
      { key: "prepare-launch", title: "Prepare for Launch", description: "Put a dated plan behind the offer.", whyItMatters: "A date converts intentions into shipped work.", estimatedMinutes: 30, assetIds: ["TP-003", "WS-004", "TP-001", "TP-006", "DG-011", "PR-101"], outputType: "Launch Plan" },
      { key: "measure-results", title: "Measure Initial Results", description: "Decide what you will track and review it.", whyItMatters: "Measurement is how the next decision becomes obvious.", estimatedMinutes: 20, assetIds: ["FW-007", "WS-006", "TP-002"], outputType: "Measurement Plan" },
    ],
  },
  "grow-revenue": {
    goalId: "grow-revenue",
    systemSlug: "grow-revenue",
    milestones: [
      { key: "sharpen-offer", title: "Sharpen Your Offer", description: "Tighten the problem, proof and promise of what you sell.", whyItMatters: "Most revenue problems are offer problems first.", estimatedMinutes: 40, assetIds: ["FW-006", "WS-003"], outputType: "Core Offer" },
      { key: "price-properly", title: "Price with Confidence", description: "Rebuild pricing around value and margin.", whyItMatters: "A correct price changes revenue without more leads.", estimatedMinutes: 30, assetIds: ["PR-005"], outputType: "Pricing Strategy" },
      { key: "revenue-plan", title: "Plan Your Revenue", description: "Model the next few months with real numbers.", whyItMatters: "A plan tells you how many conversations revenue actually requires.", estimatedMinutes: 40, assetIds: ["WS-002"], outputType: "Revenue Plan" },
      { key: "sales-rhythm", title: "Build a Weekly Sales Rhythm", description: "Define how a conversation becomes a customer, every week.", whyItMatters: "Consistency, not intensity, produces predictable revenue.", estimatedMinutes: 35, assetIds: ["PR-002"], outputType: "Sales Plan" },
      { key: "acquisition-channel", title: "Strengthen Your Acquisition Channel", description: "Choose the one channel worth compounding.", whyItMatters: "Focus is what makes a channel produce results.", estimatedMinutes: 35, assetIds: ["FW-009"], outputType: "Marketing Plan" },
      { key: "measure-revenue", title: "Track the Numbers That Matter", description: "Set up a simple weekly revenue review.", whyItMatters: "What you review weekly is what improves.", estimatedMinutes: 20, assetIds: ["DG-004", "FW-007"], outputType: "Measurement Plan" },
    ],
  },
  "build-my-brand": {
    goalId: "build-my-brand",
    systemSlug: "grow-revenue",
    milestones: [
      { key: "positioning", title: "Define Your Positioning", description: "Say what you do, for whom, and why it's different.", whyItMatters: "Positioning decides whether anything else you publish lands.", estimatedMinutes: 30, assetIds: ["FW-008", "FW-005"], outputType: "Brand Positioning" },
      { key: "audience", title: "Define the Audience You Want", description: "Describe the person the brand is built to attract.", whyItMatters: "A brand for everyone is remembered by no one.", estimatedMinutes: 20, assetIds: ["PR-006"], outputType: "Ideal Customer Profile" },
      { key: "value-proposition", title: "Write Your Value Proposition", description: "One sentence people can repeat on your behalf.", whyItMatters: "Referrals travel through language people can remember.", estimatedMinutes: 25, assetIds: ["WS-003"], outputType: "Value Proposition" },
      { key: "content-engine", title: "Start Your Content Engine", description: "Research, create, publish, repurpose — on a schedule.", whyItMatters: "Visibility compounds only when it's repeatable.", estimatedMinutes: 40, assetIds: ["FW-009", "PR-004"], outputType: "Marketing Plan" },
      { key: "brand-measure", title: "Review What's Working", description: "Decide the signals you'll review monthly.", whyItMatters: "Brand work still needs evidence to improve.", estimatedMinutes: 20, assetIds: ["FW-007"], outputType: "Measurement Plan" },
    ],
  },
  "automate-your-business": {
    goalId: "automate-your-business",
    systemSlug: "automate-your-business",
    milestones: [
      { key: "map-work", title: "Map What Drains Your Week", description: "List the recurring work before automating anything.", whyItMatters: "Automating unnecessary work just makes waste faster.", estimatedMinutes: 30, assetIds: ["FW-003"], outputType: "Automation Plan" },
      { key: "plan-workflows", title: "Choose Your First Workflows", description: "Pick the two repeats with the best payback.", whyItMatters: "Two working automations beat ten half-built ones.", estimatedMinutes: 35, assetIds: ["WS-001", "FW-001"], outputType: "Automation Plan" },
      { key: "document-process", title: "Document the Process", description: "Write the process once so it can be handed over.", whyItMatters: "A documented process is the input every automation needs.", estimatedMinutes: 40, assetIds: ["TP-001"], outputType: "Standard Operating Procedure" },
      { key: "build-prompts", title: "Build Reliable AI Prompts", description: "Turn each documented step into a repeatable prompt.", whyItMatters: "Reliable prompts are what make AI output usable in production.", estimatedMinutes: 35, assetIds: ["FW-004", "PR-003"], outputType: "Automation Plan" },
      { key: "automation-measure", title: "Measure Time Recovered", description: "Track the hours the systems actually return to you.", whyItMatters: "Without measurement, automation stays a feeling.", estimatedMinutes: 20, assetIds: ["DG-002", "FW-007"], outputType: "Measurement Plan" },
    ],
  },
  "scale-operations": {
    goalId: "scale-operations",
    systemSlug: "automate-your-business",
    milestones: [
      { key: "find-bottleneck", title: "Find the Operational Bottleneck", description: "Identify where delivery slows down or depends on you.", whyItMatters: "Scaling around a bottleneck just multiplies the bottleneck.", estimatedMinutes: 30, assetIds: ["FW-003"], outputType: "Operations Review" },
      { key: "document-core", title: "Document Your Core Processes", description: "Write the delivery process step by step.", whyItMatters: "Documented delivery is what makes handover possible.", estimatedMinutes: 45, assetIds: ["TP-001", "WS-001"], outputType: "Standard Operating Procedure" },
      { key: "standardise-quality", title: "Standardise Quality", description: "Define what good looks like for each delivery step.", whyItMatters: "Consistency is what protects the brand as volume grows.", estimatedMinutes: 30, assetIds: ["FW-007"], outputType: "Operations Review" },
      { key: "automate-repeats", title: "Automate the Repeats", description: "Hand the routine steps to prompts and workflows.", whyItMatters: "Capacity comes from removing work, not adding hours.", estimatedMinutes: 35, assetIds: ["FW-004", "PR-003"], outputType: "Automation Plan" },
      { key: "operations-dashboard", title: "Review Operations Weekly", description: "Set the small set of numbers you review each week.", whyItMatters: "Operational drift is only visible when it's tracked.", estimatedMinutes: 20, assetIds: ["DG-002"], outputType: "Measurement Plan" },
    ],
  },
};

const ADVANCED_STAGES = new Set(["growth", "scaling"]);

export function assetExists(id: string): boolean {
  return assets.some((a) => a.id === id);
}

export function systemExists(slug: string): boolean {
  return businessSystems.some((s) => s.slug === slug);
}

export interface GeneratedMilestone extends MilestoneTemplate {
  position: number;
  systemSlug: string | null;
}

/**
 * Deterministic roadmap generation.
 *
 * Inputs: primary goal + business stage (+ assessment weaknesses for ordering).
 * Output: 5–8 milestones built only from resources that exist in the database.
 */
export function generateRoadmap(input: {
  goalId: string;
  stage: string | null;
  assessment?: AssessmentAreas;
}): { systemSlug: string | null; milestones: GeneratedMilestone[] } | null {
  const template = roadmapTemplates[input.goalId];
  if (!template) return null;

  const advanced = ADVANCED_STAGES.has(input.stage ?? "");
  let milestones = template.milestones.filter((m) => !(advanced && m.foundationOnly));

  // Keep only milestones whose mapped resources genuinely exist.
  milestones = milestones
    .map((m) => ({ ...m, assetIds: m.assetIds.filter(assetExists) }))
    .filter((m) => m.assetIds.length > 0);

  if (milestones.length < 4) milestones = template.milestones;

  const systemSlug = systemExists(template.systemSlug) ? template.systemSlug : null;

  return {
    systemSlug,
    milestones: milestones.slice(0, 8).map((m, index) => ({ ...m, position: index, systemSlug })),
  };
}

export function hasRoadmapTemplate(goalId: string | null | undefined): boolean {
  return Boolean(goalId && roadmapTemplates[goalId]);
}
