/**
 * AI Business Academy™ — Wave 1 demo content.
 *
 * Extension points for later waves are marked with `wave2`/`wave3` comments so
 * quizzes, certificates and community threads can attach without a rewrite.
 */

export type CourseCategory =
  | "AI Fundamentals"
  | "AI for Business"
  | "Entrepreneurship"
  | "Marketing"
  | "Sales"
  | "Automation"
  | "Prompt Engineering"
  | "Productivity"
  | "Leadership";

export const COURSE_CATEGORIES: CourseCategory[] = [
  "AI Fundamentals",
  "AI for Business",
  "Entrepreneurship",
  "Marketing",
  "Sales",
  "Automation",
  "Prompt Engineering",
  "Productivity",
  "Leadership",
];

export type SkillLevel = "Beginner" | "Intermediate" | "Advanced";

export const SKILL_LEVELS: SkillLevel[] = ["Beginner", "Intermediate", "Advanced"];

export type LessonKind = "video" | "reading" | "exercise";

export interface Lesson {
  id: string;
  title: string;
  kind: LessonKind;
  minutes: number;
  summary: string;
  body: string[];
  /** wave2: quizId?: string */
}

export interface Module {
  id: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

export interface CourseDownload {
  label: string;
  assetId?: string;
  kind: "Worksheet" | "Template" | "Prompt" | "Checklist";
}

export interface Instructor {
  name: string;
  role: string;
  bio: string;
  initials: string;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  category: CourseCategory;
  level: SkillLevel;
  minutes: number;
  summary: string;
  objectives: string[];
  instructor: Instructor;
  modules: Module[];
  downloads: CourseDownload[];
  relatedAssetIds: string[];
  addedOn: string;
  featured?: boolean;
  /** wave2: certificateEnabled, wave3: communitySpaceId */
}

export interface LearningPath {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  outcome: string;
  level: SkillLevel;
  estimatedTime: string;
  courseIds: string[];
  demoProgress: number;
  accent: string;
}

/* ------------------------------------------------------------------ helpers */

const kinds: LessonKind[] = ["video", "reading", "exercise"];

function buildModules(courseId: string, blueprint: [string, string[]][]): Module[] {
  return blueprint.map(([moduleTitle, lessonTitles], mi) => ({
    id: `${courseId}-m${mi + 1}`,
    title: moduleTitle,
    summary: `Work through ${lessonTitles.length} lessons covering ${moduleTitle.toLowerCase()}.`,
    lessons: lessonTitles.map((title, li) => {
      const kind = kinds[(mi + li) % kinds.length]!;
      return {
        id: `${courseId}-m${mi + 1}-l${li + 1}`,
        title,
        kind,
        minutes: 6 + ((mi + li) % 4) * 4,
        summary: `A focused ${kind} lesson on ${title.toLowerCase()}.`,
        body: [
          `In this lesson you'll break down ${title.toLowerCase()} into a repeatable move you can run this week.`,
          "Start with the outcome you want, then work backwards to the smallest system that produces it. Most entrepreneurs over-build here — resist that.",
          "Use the downloads panel to grab the matching worksheet, fill it in as you watch, and capture what you'd change in your notes.",
          "When you're done, mark the lesson complete and continue. Progress is tracked in this browser for the demo.",
        ],
      };
    }),
  }));
}

function instructor(name: string, role: string, bio: string): Instructor {
  return {
    name,
    role,
    bio,
    initials: name
      .split(" ")
      .map((p) => p[0])
      .join(""),
  };
}

const hostA = instructor(
  "Academy Faculty",
  "AI Business Hub™ curriculum team",
  "Placeholder instructor profile. Course faculty bios, headshots and credentials are managed from the Academy admin in a later wave.",
);

interface CourseSeed {
  id: string;
  title: string;
  subtitle: string;
  category: CourseCategory;
  level: SkillLevel;
  summary: string;
  objectives: string[];
  blueprint: [string, string[]][];
  downloads: CourseDownload[];
  relatedAssetIds?: string[];
  addedOn: string;
  featured?: boolean;
}

const seeds: CourseSeed[] = [
  {
    id: "ai-foundations",
    title: "AI Foundations for Entrepreneurs",
    subtitle: "What AI actually is, and where it pays off in a small business",
    category: "AI Fundamentals",
    level: "Beginner",
    summary:
      "A plain-English grounding in modern AI: how models work, what they're good at, where they fail, and how to pick the first three places to use them in your business.",
    objectives: [
      "Explain how language models generate output — without the jargon",
      "Spot the three failure modes that cause most bad AI output",
      "Score any task for AI-fit using a simple leverage matrix",
      "Choose your first AI workflow and set a success measure",
    ],
    blueprint: [
      ["Getting oriented", ["How language models actually work", "Capabilities and hard limits", "The vocabulary you need"]],
      ["Finding leverage", ["The AI leverage matrix", "Scoring your own tasks", "Choosing the first workflow"]],
      ["Working safely", ["Verification habits", "Data you should never paste", "Setting a quality bar"]],
    ],
    downloads: [{ label: "AI Leverage Matrix worksheet", kind: "Worksheet" }, { label: "First-workflow checklist", kind: "Checklist" }],
    addedOn: "2026-05-04",
    featured: true,
  },
  {
    id: "prompt-engineering-core",
    title: "Prompt Engineering Core",
    subtitle: "Reliable prompts you can reuse every day",
    category: "Prompt Engineering",
    level: "Beginner",
    summary:
      "Move from one-off questions to structured, reusable prompts. Learn the anatomy of a prompt that produces consistent, on-brand output.",
    objectives: [
      "Write prompts using the Role–Context–Task–Format pattern",
      "Build a reusable prompt library for your business",
      "Diagnose and repair a prompt that keeps drifting",
      "Chain prompts for multi-step work",
    ],
    blueprint: [
      ["Prompt anatomy", ["Role, context, task, format", "Giving the model examples", "Constraints that actually stick"]],
      ["Reliability", ["Diagnosing drift", "Testing a prompt properly", "Versioning your prompts"]],
      ["Chaining", ["Multi-step prompt chains", "Handing output between steps"]],
    ],
    downloads: [{ label: "Prompt template pack", kind: "Prompt" }, { label: "Prompt QA checklist", kind: "Checklist" }],
    addedOn: "2026-05-11",
    featured: true,
  },
  {
    id: "ai-business-operating-system",
    title: "The AI Business Operating System",
    subtitle: "Wire AI into how your company actually runs",
    category: "AI for Business",
    level: "Intermediate",
    summary:
      "Design the operating layer: which decisions stay human, which get assisted, and which get automated — then document it so the business runs without you.",
    objectives: [
      "Map your business into five operating systems",
      "Decide human / assisted / automated for each process",
      "Write SOPs an AI assistant can follow",
      "Instrument each system with one health metric",
    ],
    blueprint: [
      ["The operating map", ["Five systems every business runs", "Mapping your current state", "Finding the bottleneck"]],
      ["Redesign", ["Human, assisted, automated", "Writing AI-ready SOPs", "Guardrails and review points"]],
      ["Instrumentation", ["One metric per system", "The weekly operating review"]],
    ],
    downloads: [{ label: "Operating map template", kind: "Template" }, { label: "AI-ready SOP worksheet", kind: "Worksheet" }],
    addedOn: "2026-04-20",
    featured: true,
  },
  {
    id: "offer-design",
    title: "Offer Design & Validation",
    subtitle: "Build something people already want to buy",
    category: "Entrepreneurship",
    level: "Beginner",
    summary:
      "Turn a vague idea into a specific, priced, testable offer — and validate it with real conversations before you build anything.",
    objectives: [
      "Write a one-sentence offer that survives scrutiny",
      "Run five validation conversations without leading the witness",
      "Price against value instead of hours",
      "Decide go / pivot / kill with evidence",
    ],
    blueprint: [
      ["Sharpening the offer", ["Problem, promise, proof", "The one-sentence offer", "Who it is not for"]],
      ["Validation", ["Finding five real conversations", "Questions that avoid false positives", "Reading the signal"]],
      ["Pricing", ["Value-based pricing basics", "Packaging tiers"]],
    ],
    downloads: [{ label: "Offer canvas worksheet", kind: "Worksheet" }, { label: "Validation interview prompts", kind: "Prompt" }],
    addedOn: "2026-03-28",
  },
  {
    id: "content-engine",
    title: "The AI Content Engine",
    subtitle: "A publishing system that runs weekly without burning you out",
    category: "Marketing",
    level: "Intermediate",
    summary:
      "Build a content system: pillars, a repeatable weekly production loop, and AI-assisted repurposing that keeps your voice intact.",
    objectives: [
      "Define three content pillars tied to your offer",
      "Run a weekly production loop in under two hours",
      "Train an AI on your voice with a style brief",
      "Repurpose one asset into five channels",
    ],
    blueprint: [
      ["Strategy", ["Choosing content pillars", "Mapping content to the buying journey"]],
      ["Production", ["The weekly loop", "Writing a voice style brief", "Editing AI drafts fast"]],
      ["Distribution", ["One-to-five repurposing", "Measuring what worked"]],
    ],
    downloads: [{ label: "Content pillar worksheet", kind: "Worksheet" }, { label: "Voice style brief template", kind: "Template" }],
    addedOn: "2026-05-18",
    featured: true,
  },
  {
    id: "sales-conversations",
    title: "Sales Conversations That Convert",
    subtitle: "A calm, structured way to sell expertise",
    category: "Sales",
    level: "Intermediate",
    summary:
      "A repeatable conversation structure for discovery, proposal and follow-up — plus AI support for prep, notes and objection handling.",
    objectives: [
      "Run discovery that surfaces the real problem",
      "Present a proposal that prices the outcome",
      "Handle the four common objections without discounting",
      "Follow up on a schedule that doesn't feel pushy",
    ],
    blueprint: [
      ["Discovery", ["Preparing with AI in ten minutes", "The discovery question ladder", "Diagnosing before prescribing"]],
      ["Proposal", ["Structuring the proposal", "Pricing the outcome"]],
      ["Close & follow-up", ["The four objections", "A follow-up cadence that works"]],
    ],
    downloads: [{ label: "Discovery call worksheet", kind: "Worksheet" }, { label: "Proposal template", kind: "Template" }],
    addedOn: "2026-04-06",
  },
  {
    id: "automation-basics",
    title: "Automation Without Engineers",
    subtitle: "Connect your tools and delete busywork",
    category: "Automation",
    level: "Intermediate",
    summary:
      "Identify repetitive work, model it as a trigger-action flow, and ship your first three automations with sensible failure handling.",
    objectives: [
      "Audit where your hours actually go",
      "Model any task as trigger, condition, action",
      "Ship three automations end to end",
      "Handle failures so automation stays trustworthy",
    ],
    blueprint: [
      ["Finding the work", ["The time audit", "Ranking by frequency × pain"]],
      ["Building", ["Trigger, condition, action", "Your first automation", "Adding AI steps safely"]],
      ["Reliability", ["Failure handling and alerts", "Documenting what you built"]],
    ],
    downloads: [{ label: "Time audit worksheet", kind: "Worksheet" }, { label: "Automation spec template", kind: "Template" }],
    addedOn: "2026-05-25",
  },
  {
    id: "deep-work-systems",
    title: "Focus Systems for Founders",
    subtitle: "Protect the hours that move the business",
    category: "Productivity",
    level: "Beginner",
    summary:
      "Design a week that protects deep work, uses AI for the shallow layer, and gives you a review ritual that keeps priorities honest.",
    objectives: [
      "Build a weekly template around two deep blocks",
      "Offload shallow work to AI assistants",
      "Run a fifteen-minute weekly review",
      "Say no with a simple priority filter",
    ],
    blueprint: [
      ["The week", ["Designing the weekly template", "Protecting deep blocks"]],
      ["The shallow layer", ["Delegating to AI", "Inbox and admin systems"]],
      ["The review", ["The fifteen-minute weekly review", "The priority filter"]],
    ],
    downloads: [{ label: "Weekly template worksheet", kind: "Worksheet" }, { label: "Weekly review checklist", kind: "Checklist" }],
    addedOn: "2026-03-15",
  },
  {
    id: "leading-small-teams",
    title: "Leading Small Teams in the AI Era",
    subtitle: "Delegation, standards and clarity at small scale",
    category: "Leadership",
    level: "Advanced",
    summary:
      "How to set standards, delegate outcomes rather than tasks, and keep a small team aligned when tooling changes every quarter.",
    objectives: [
      "Delegate outcomes with a clear definition of done",
      "Set an AI usage policy your team will follow",
      "Run a one-page operating cadence",
      "Give feedback that changes behaviour",
    ],
    blueprint: [
      ["Clarity", ["Outcomes over tasks", "Definition of done"]],
      ["Standards", ["Writing an AI usage policy", "Quality review rituals"]],
      ["Cadence", ["The one-page operating cadence", "Feedback that lands"]],
    ],
    downloads: [{ label: "Delegation worksheet", kind: "Worksheet" }, { label: "AI usage policy template", kind: "Template" }],
    addedOn: "2026-02-22",
  },
  {
    id: "advanced-prompting",
    title: "Advanced Prompting & Agents",
    subtitle: "Structured output, evaluation and multi-step agents",
    category: "Prompt Engineering",
    level: "Advanced",
    summary:
      "Push beyond chat: structured output, evaluation harnesses, retrieval grounding and simple agent loops you can actually maintain.",
    objectives: [
      "Force reliable structured output",
      "Build a lightweight evaluation set",
      "Ground answers in your own documents",
      "Design an agent loop with stop conditions",
    ],
    blueprint: [
      ["Structure", ["Schemas and structured output", "Handling malformed responses"]],
      ["Evaluation", ["Building an eval set", "Scoring quality over time"]],
      ["Agents", ["Grounding with your documents", "Agent loops and stop conditions"]],
    ],
    downloads: [{ label: "Eval set template", kind: "Template" }, { label: "Agent design worksheet", kind: "Worksheet" }],
    addedOn: "2026-06-01",
  },
  {
    id: "client-delivery",
    title: "Client Delivery Systems",
    subtitle: "Onboard, deliver and renew without chaos",
    category: "AI for Business",
    level: "Intermediate",
    summary:
      "A delivery backbone for consultants and agencies: onboarding, status rhythm, scope control and a renewal conversation that isn't awkward.",
    objectives: [
      "Standardise onboarding into one repeatable flow",
      "Run a status rhythm clients actually value",
      "Control scope without damaging the relationship",
      "Set up renewals months before they're due",
    ],
    blueprint: [
      ["Onboarding", ["The first 72 hours", "Kickoff agenda and artefacts"]],
      ["Delivery", ["Status rhythm", "Scope control scripts"]],
      ["Renewal", ["The value recap", "Renewal conversation"]],
    ],
    downloads: [{ label: "Client onboarding checklist", kind: "Checklist" }, { label: "Status update template", kind: "Template" }],
    addedOn: "2026-04-13",
  },
  {
    id: "creator-monetisation",
    title: "Creator Monetisation Playbook",
    subtitle: "Turn an audience into predictable revenue",
    category: "Entrepreneurship",
    level: "Intermediate",
    summary:
      "Product ladders, launches and evergreen offers for creators — with AI doing the heavy lifting on production and repurposing.",
    objectives: [
      "Design a three-step product ladder",
      "Run a launch without burning the list",
      "Convert a launch into an evergreen funnel",
      "Track the four numbers that matter",
    ],
    blueprint: [
      ["The ladder", ["Free, entry, core", "Pricing the ladder"]],
      ["Launching", ["The launch calendar", "Email sequence structure"]],
      ["Evergreen", ["Turning a launch evergreen", "The four numbers"]],
    ],
    downloads: [{ label: "Product ladder worksheet", kind: "Worksheet" }, { label: "Launch email templates", kind: "Template" }],
    addedOn: "2026-05-30",
  },
  {
    id: "freelance-pipeline",
    title: "The Freelance Pipeline",
    subtitle: "Stop the feast-and-famine cycle",
    category: "Sales",
    level: "Beginner",
    summary:
      "Build a lightweight pipeline: positioning, a weekly outreach habit, and proposals that convert without a sales team.",
    objectives: [
      "Position around a specific problem, not a skill list",
      "Run a 30-minute weekly outreach block",
      "Send proposals that answer objections up front",
      "Keep a simple pipeline you'll actually update",
    ],
    blueprint: [
      ["Positioning", ["Problem-first positioning", "Your one-line pitch"]],
      ["Outreach", ["The weekly outreach block", "Warm and cold approaches"]],
      ["Converting", ["Proposal structure", "Tracking the pipeline"]],
    ],
    downloads: [{ label: "Positioning worksheet", kind: "Worksheet" }, { label: "Outreach prompt pack", kind: "Prompt" }],
    addedOn: "2026-03-08",
  },
  {
    id: "local-business-ai",
    title: "AI for Local & Small Business",
    subtitle: "Practical wins for teams without a tech department",
    category: "AI for Business",
    level: "Beginner",
    summary:
      "The highest-return AI uses for small operators: customer replies, scheduling, reviews, local marketing and simple reporting.",
    objectives: [
      "Automate customer replies without sounding robotic",
      "Use AI for local marketing and reviews",
      "Build a one-page weekly report",
      "Train staff on safe, useful AI habits",
    ],
    blueprint: [
      ["Customer facing", ["Reply templates that sound human", "Reviews and reputation"]],
      ["Operations", ["Scheduling and admin", "The one-page weekly report"]],
      ["Team", ["Training staff", "Simple usage rules"]],
    ],
    downloads: [{ label: "Reply template pack", kind: "Template" }, { label: "Staff AI habits checklist", kind: "Checklist" }],
    addedOn: "2026-04-27",
  },
  {
    id: "ai-career-toolkit",
    title: "The AI Professional Toolkit",
    subtitle: "Become the person who ships AI work at your company",
    category: "AI Fundamentals",
    level: "Advanced",
    summary:
      "For professionals adopting AI inside an organisation: choosing pilots, proving value, managing risk and communicating results upward.",
    objectives: [
      "Choose a pilot that can succeed in 30 days",
      "Build a before/after value case",
      "Handle risk, privacy and policy questions",
      "Present results to non-technical stakeholders",
    ],
    blueprint: [
      ["Choosing", ["Pilot selection criteria", "Scoping for 30 days"]],
      ["Proving", ["Baseline and measurement", "The value case"]],
      ["Scaling", ["Risk and policy questions", "Presenting upward"]],
    ],
    downloads: [{ label: "Pilot scoping worksheet", kind: "Worksheet" }, { label: "Value case template", kind: "Template" }],
    addedOn: "2026-06-08",
  },
  {
    id: "brand-positioning",
    title: "Positioning & Brand Story",
    subtitle: "Say the thing that makes people lean in",
    category: "Marketing",
    level: "Beginner",
    summary:
      "Find the sharp edge of your positioning and write the story that carries it across your site, pitch and content.",
    objectives: [
      "Choose a category and a wedge",
      "Write a positioning statement that isn't generic",
      "Turn positioning into homepage copy",
      "Keep the story consistent across channels",
    ],
    blueprint: [
      ["Positioning", ["Category and wedge", "The positioning statement"]],
      ["Story", ["Story structure that sells", "Homepage copy from positioning"]],
    ],
    downloads: [{ label: "Positioning canvas", kind: "Worksheet" }, { label: "Homepage copy template", kind: "Template" }],
    addedOn: "2026-02-14",
  },
  {
    id: "operations-metrics",
    title: "Metrics That Actually Guide Decisions",
    subtitle: "A small dashboard you'll look at every week",
    category: "Productivity",
    level: "Intermediate",
    summary:
      "Pick the handful of numbers that predict your business's health, wire them into one view, and build the habit of acting on them.",
    objectives: [
      "Choose leading indicators, not vanity metrics",
      "Build a one-screen dashboard",
      "Set thresholds that trigger action",
      "Run the weekly numbers review",
    ],
    blueprint: [
      ["Choosing", ["Leading vs lagging", "Your five numbers"]],
      ["Building", ["The one-screen dashboard", "Thresholds and alerts"]],
      ["Acting", ["The weekly numbers review"]],
    ],
    downloads: [{ label: "Metrics selection worksheet", kind: "Worksheet" }, { label: "Dashboard template", kind: "Template" }],
    addedOn: "2026-01-30",
  },
  {
    id: "team-automation",
    title: "Automating Team Workflows",
    subtitle: "Scale operations before you scale headcount",
    category: "Automation",
    level: "Advanced",
    summary:
      "Design cross-team automations with clear ownership, review gates and rollback — the difference between leverage and chaos.",
    objectives: [
      "Map a cross-team workflow end to end",
      "Add review gates where mistakes are costly",
      "Assign ownership for every automation",
      "Plan rollback and change management",
    ],
    blueprint: [
      ["Mapping", ["End-to-end workflow mapping", "Finding the handoffs"]],
      ["Designing", ["Review gates", "Ownership and on-call"]],
      ["Changing", ["Rollback plans", "Rolling out to the team"]],
    ],
    downloads: [{ label: "Workflow map template", kind: "Template" }, { label: "Automation ownership sheet", kind: "Worksheet" }],
    addedOn: "2026-06-15",
  },
];

export const courses: Course[] = seeds.map((seed) => {
  const modules = buildModules(seed.id, seed.blueprint);
  const minutes = modules.reduce(
    (total, m) => total + m.lessons.reduce((sum, l) => sum + l.minutes, 0),
    0,
  );
  return {
    id: seed.id,
    title: seed.title,
    subtitle: seed.subtitle,
    category: seed.category,
    level: seed.level,
    minutes,
    summary: seed.summary,
    objectives: seed.objectives,
    instructor: hostA,
    modules,
    downloads: seed.downloads,
    relatedAssetIds: seed.relatedAssetIds ?? [],
    addedOn: seed.addedOn,
    ...(seed.featured ? { featured: true } : {}),
  };
});

export const learningPaths: LearningPath[] = [
  {
    slug: "entrepreneur",
    title: "Entrepreneur Path",
    tagline: "Idea to validated, repeatable business",
    description:
      "For founders building from zero. Sharpen the offer, validate demand, then install the operating system that keeps the business running as it grows.",
    outcome: "A validated offer and a documented operating system",
    level: "Beginner",
    estimatedTime: "6 weeks · ~5 hrs",
    courseIds: ["ai-foundations", "offer-design", "ai-business-operating-system", "operations-metrics"],
    demoProgress: 42,
    accent: "from-primary/15 to-primary/5",
  },
  {
    slug: "creator",
    title: "Creator Path",
    tagline: "Audience to predictable revenue",
    description:
      "For creators who publish. Build a content engine that runs weekly, then turn attention into a product ladder that earns while you sleep.",
    outcome: "A weekly content engine and a three-step product ladder",
    level: "Intermediate",
    estimatedTime: "5 weeks · ~4 hrs",
    courseIds: ["prompt-engineering-core", "content-engine", "creator-monetisation", "brand-positioning"],
    demoProgress: 18,
    accent: "from-sky/20 to-sky/5",
  },
  {
    slug: "freelancer",
    title: "Freelancer Path",
    tagline: "End the feast-and-famine cycle",
    description:
      "For independents selling their time. Position sharply, keep a pipeline warm, and use AI to deliver more without working more hours.",
    outcome: "A steady pipeline and a lighter delivery load",
    level: "Beginner",
    estimatedTime: "4 weeks · ~4 hrs",
    courseIds: ["ai-foundations", "freelance-pipeline", "deep-work-systems", "automation-basics"],
    demoProgress: 0,
    accent: "from-emerald-500/15 to-emerald-500/5",
  },
  {
    slug: "consultant",
    title: "Consultant Path",
    tagline: "Sell expertise, deliver systems",
    description:
      "For advisors and agencies. Run calm sales conversations, deliver against a repeatable backbone, and renew clients before they think about leaving.",
    outcome: "A sales and delivery backbone you can hand to a team",
    level: "Intermediate",
    estimatedTime: "6 weeks · ~5 hrs",
    courseIds: ["sales-conversations", "client-delivery", "ai-business-operating-system", "leading-small-teams"],
    demoProgress: 63,
    accent: "from-amber-500/15 to-amber-500/5",
  },
  {
    slug: "small-business",
    title: "Small Business Path",
    tagline: "Practical AI for teams without a tech department",
    description:
      "For established operators. Start with the highest-return everyday wins, then automate the admin that eats your week.",
    outcome: "Three shipped automations and a weekly one-page report",
    level: "Beginner",
    estimatedTime: "5 weeks · ~4 hrs",
    courseIds: ["local-business-ai", "automation-basics", "operations-metrics", "leading-small-teams"],
    demoProgress: 25,
    accent: "from-rose-500/15 to-rose-500/5",
  },
  {
    slug: "ai-professional",
    title: "AI Professional Path",
    tagline: "Become the person who ships AI work",
    description:
      "For professionals inside an organisation. Go deep on prompting and agents, then learn to pick pilots, prove value and scale responsibly.",
    outcome: "A shipped pilot with a documented value case",
    level: "Advanced",
    estimatedTime: "7 weeks · ~6 hrs",
    courseIds: ["prompt-engineering-core", "advanced-prompting", "ai-career-toolkit", "team-automation"],
    demoProgress: 8,
    accent: "from-violet-500/15 to-violet-500/5",
  },
];

/* -------------------------------------------------------------------- lookups */

export const courseById = new Map(courses.map((c) => [c.id, c]));
export const pathBySlug = new Map(learningPaths.map((p) => [p.slug, p]));

export function coursesForPath(slug: string): Course[] {
  const path = pathBySlug.get(slug);
  if (!path) return [];
  return path.courseIds.map((id) => courseById.get(id)).filter(Boolean) as Course[];
}

export function pathsForCourse(courseId: string): LearningPath[] {
  return learningPaths.filter((p) => p.courseIds.includes(courseId));
}

export function lessonsOf(course: Course): Lesson[] {
  return course.modules.flatMap((m) => m.lessons);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

export const recentlyAddedCourses = [...courses]
  .sort((a, b) => b.addedOn.localeCompare(a.addedOn))
  .slice(0, 4);

export const featuredCourses = courses.filter((c) => c.featured);