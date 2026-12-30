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
  videoUrl?: string;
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
          "When you're done, mark the lesson complete and continue. Progress is saved in this browser.",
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
  "The AI Business Hub curriculum team develops practical lessons that connect business concepts to guided systems, resources and action.",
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

const seedCourses: Course[] = seeds.map((seed) => {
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

/* ------------------------------------------------------- Business Builder
 * The 7-stage guided path: Decide, Validate, Set Up, Build the Offer,
 * Launch, Sell, Grow. Stage 1 is fully written; Stages 2-7 ship with an
 * overview lesson each while their full lessons are in production.
 * Lesson videos attach later by flipping a lesson's kind to "video" —
 * the learn page already renders a video placeholder for that kind. */

const builderStage1: Course = {
  id: "builder-stage-1-decide",
  title: "Stage 1: Decide",
  subtitle: "Pick one business idea on purpose — scored, not guessed",
  category: "Entrepreneurship",
  level: "Beginner",
  minutes: 18,
  summary:
    "Stop guessing. Work through six short lessons to find problems worth solving, inventory what you already have, generate ideas that fit you, and score them with the AI Idea Validator. Stage 1 is complete — and Stage 2 unlocks — when you have both: a chosen idea scoring 60 or higher out of 100 in the Idea Validator, committed to for the next 90 days, and your One-Paragraph Business Snapshot (who you help, what problem you solve, what you sell, and why you're the right person to sell it). A high score does not guarantee success — it shows you where an idea is strong and where it is weak before you spend money on it.",
  objectives: [
    "Say the one-sentence definition of a business and the three ways to get paid",
    "Spot the four signs of a problem worth solving and keep a Problem List",
    "Inventory your skills, experience and unfair advantage",
    "Generate 10-15 business ideas from your own problems and skills using AI",
    "Score ideas on the five Validator dimensions: demand, ability to pay, unfair advantage, speed to first sale, and fit",
    "Commit to ONE idea for 90 days and write your One-Paragraph Business Snapshot",
  ],
  instructor: hostA,
  modules: [
    {
      id: "builder-stage-1-decide-m1",
      title: "Decide: Choose your one idea",
      summary:
        "Six lessons that take you from 'I don't know what to sell' to one scored, committed business idea and a snapshot paragraph that describes it clearly.",
      lessons: [
        {
          id: "builder-stage-1-decide-m1-l1",
          title: "How Business Actually Makes Money",
          kind: "video",
          videoUrl: "/videos/lesson1-how-business-makes-money.mp4",
          minutes: 3,
          summary:
            "The plain-English core of every business: someone has a problem, you solve it, they pay you — plus the three ways to get paid and the only math that matters at the start.",
          body: [
            "A business is simple at its core: someone has a problem, you solve it, they pay you. Everything else — logos, websites, social media — is decoration. If nobody pays, you don't have a business yet; you have a hobby with expenses.",
            "There are three ways to get paid. Sell a product: something made once and sold many times, like a guide or a physical item. Sell a service: your time and skill, done for the customer. Or sell access and knowledge: teaching, memberships, and digital downloads. Every business you will study in this Hub is one of these three, or a mix of them.",
            "'I need a big idea' is a myth. Most healthy businesses solve an ordinary problem for a specific group of people. A barber who loses bookings to messy messages doesn't need a revolutionary app — he needs his booking fixed. Ordinary problems, clearly solved, are where beginners win.",
            "The only math that matters at the start: price x number of customers = revenue. A $50 offer needs 20 customers to make $1,000. A $500 offer needs 2. Small numbers are reachable numbers — you can probably name your first 20 customers today.",
            "Why AI changes the game for beginners: work that used to need a team — writing, design, research, admin — can now be done by one person with the right tools. That is what this Hub teaches, stage by stage. Try it now in the AI Copilot: 'Explain the three ways to make money like I'm a complete beginner, and give me one everyday example of each.'",
            "Checklist — tick these off before you move on:",
            "☐ I can say the one-sentence definition of a business out loud.",
            "☐ I can name the three ways to get paid (product, service, access/knowledge).",
            "☐ I did the simple math for one made-up offer (price x customers).",
            "☐ I understand that my business will solve a problem for a specific group of people.",
          ],
        },
        {
          id: "builder-stage-1-decide-m1-l2",
          title: "Finding Problems Worth Solving",
          kind: "reading",
          minutes: 3,
          summary:
            "People buy relief from a problem, not products. Learn the four signs of a problem worth solving, where problems hide, and start your Problem List.",
          body: [
            "People don't buy products — they buy relief from a problem, or progress toward a goal. The stronger the problem, the easier the sale. Your job this week is to become a problem hunter.",
            "A problem is worth solving when it has four signs: it happens often; it costs the person money, time, or stress; they are already trying to fix it; and they can pay to fix it. A problem missing two or more of these signs will be hard to sell against, however clever the solution.",
            "Problems hide in plain sight: your own frustrations, your job, your community, comment sections, and reviews of products that already exist — every 'I wish it did X...' is a customer describing an unmet need. Questions people ask again and again online are problems announcing themselves.",
            "Learn the difference between nice-to-have and must-fix. 'It would be cool if...' is a nice-to-have. 'I can't keep living like this' is a must-fix. Must-fix problems build businesses, because the customer is already motivated before you say a word.",
            "Start your Problem List today — a running note of every problem you notice for one week — using the Problem Hunter Worksheet in the downloads: the problem, who has it, how often, what it costs them, and what they do about it now. This list becomes your idea goldmine in Lesson 4. You can also ask the Copilot: 'Here is a problem I noticed — ask me 5 questions to help me understand who has this problem and how much it costs them.'",
            "Checklist — tick these off before you move on:",
            "☐ I understand the four signs of a problem worth solving.",
            "☐ I started my Problem List and added at least 5 real problems.",
            "☐ For each problem, I wrote down who has it and what it costs them.",
            "☐ I marked which problems look like 'must-fix' vs 'nice-to-have'.",
          ],
        },
        {
          id: "builder-stage-1-decide-m1-l3",
          title: "Start With What You Already Have",
          kind: "reading",
          minutes: 3,
          summary:
            "Your best first business is hiding in your job skills, life experience, and the things people already ask you for help with. Take inventory before you chase trends.",
          body: [
            "Your best first business is usually hiding in what you already know: your job skills, your life experience, your hobbies, and the things people already ask you for help with. You don't need a new identity — you need an inventory.",
            "Your unfair advantage is real. Experience, a community that trusts you, a language or culture you understand, your location, your story — big companies can't copy you. The barber setting up booking pages for other barbers wins because he has lived their exact week.",
            "Picture three circles: what you know, what people will pay for, and what you can start with your time and budget. Your idea should sit where all three overlap. An idea in only two circles will stall — too hard to sell, or too hard to start.",
            "Starting from your strengths beats chasing trends. Trends change; your experience doesn't. And you can reach your first customer faster, because you already know the world your customer lives in.",
            "Be honest about your real resources: how many hours per week, and how much starting budget, do you actually have? Your idea must fit your real life, not your dream life. Complete the Skills & Assets Inventory in the downloads, then ask the Copilot: 'Here is my skills and experience list — what kinds of problems am I unusually well placed to solve?'",
            "Checklist — tick these off before you move on:",
            "☐ I completed my Skills & Assets Inventory.",
            "☐ I listed at least 3 things people already ask me for help with.",
            "☐ I wrote down my honest hours-per-week and starting budget.",
            "☐ I identified at least one unfair advantage I have.",
          ],
        },
        {
          id: "builder-stage-1-decide-m1-l4",
          title: "Generate Your Idea List With AI",
          kind: "reading",
          minutes: 3,
          summary:
            "Combine your Problem List with your Skills & Assets Inventory and use the AI Idea Generator to produce 10-15 raw ideas that actually fit you.",
          body: [
            "Now combine your two assets: the Problem List from Lesson 2 and the Skills & Assets Inventory from Lesson 3. Ideas built from your own problems and skills fit you — they are not random ideas copied from the internet.",
            "Every idea takes one of three shapes: a product (a digital guide, a physical item), a service (done-for-you help), or knowledge/access (a course, membership, or community). The same problem can become any of the three — a booking problem can be a template, a setup service, or a course teaching barbers to do it themselves.",
            "Use the Idea Generator inside the Copilot properly: give it your real inputs, ask for many ideas, then ask it to explain who would pay and why for each one. Vague inputs produce vague ideas; your lists are what make the output yours.",
            "Aim for 10-15 raw ideas, written on the Idea List Sheet in the downloads: one clear sentence each — what it is, who it's for, what problem it solves, and its shape (product, service, or knowledge/access). You can't score and compare if you only have one idea.",
            "Avoid the trap: do not fall in love with the first idea. This week, ideas are just candidates, not commitments. Lesson 5 judges them with evidence; Lesson 6 picks the winner.",
            "Checklist — tick these off before you move on:",
            "☐ I generated at least 10 business ideas using my own problems and skills as inputs.",
            "☐ Each idea is written in one clear sentence: what it is and who it's for.",
            "☐ I marked each idea as product, service, or knowledge/access.",
            "☐ I resisted picking a winner — all ideas go to scoring next lesson.",
          ],
        },
        {
          id: "builder-stage-1-decide-m1-l5",
          title: "Score Every Idea",
          kind: "reading",
          minutes: 3,
          summary:
            "Meet the Idea Validator. Score your top ideas on demand, ability to pay, unfair advantage, speed to first sale, and fit — before you invest anything.",
          body: [
            "Why scoring beats gut feeling: your excitement is not evidence. Scoring forces you to look at demand, money, and your own fit before you invest time or cash.",
            "The Idea Validator scores every idea on five dimensions. Demand (25 points): are real people actively looking for this solution? Ability to Pay (20 points): can — and will — those people pay a fair price? Your Unfair Advantage (20 points): do your skills, experience, or community give you a head start? Speed to First Sale (20 points): could you realistically make a first sale within 30-60 days? Fit With Your Life (15 points): does it match your hours, budget, and energy?",
            "Run your top 3-5 ideas through the Validator and read the whole report — the score, the verdict, the strengths, the risks, and the one next action. The verdict bands: 80-100 Strong, move forward. 60-79 Promising, with gaps to fix. 40-59 Risky as written. Below 40 Not yet.",
            "A weak score is not a dead end. Sometimes one fix — a narrower customer, a clearer problem, a better price — lifts an idea a whole band. The Validator shows you the fix; you don't have to throw the idea away. You can also score by hand with the Business Idea Scorecard in the downloads and compare reports side by side.",
            "Be clear about what the score is not: it is not a promise of income and not a guarantee. It is a clear-eyed look before you spend — a thinking tool. You stay the decision-maker.",
            "Checklist — tick these off before you move on:",
            "☐ I understand the five scoring dimensions and why each one matters.",
            "☐ I ran my top 3-5 ideas through the Idea Validator.",
            "☐ I read the strengths and risks for each scored idea — not just the number.",
            "☐ I have a clear top 2 ideas going into the final lesson.",
            "Your next step: open the Idea Validator from your dashboard tools (sidebar → Build → Idea Validator) and score your top 3–5 ideas now — then bring your top 2 into the final lesson.",
          ],
        },
        {
          id: "builder-stage-1-decide-m1-l6",
          title: "Pick ONE Idea and Write Your Snapshot",
          kind: "reading",
          minutes: 3,
          summary:
            "Focus is a beginner's superpower. Commit to one idea for 90 days and write the One-Paragraph Business Snapshot you'll refine at every later stage.",
          body: [
            "Picking one idea wins. Ten half-started ideas earn nothing; one idea given 90 days has a real chance to be tested properly. This lesson turns your scored list into a decision.",
            "Breaking a tie between your top two? Ask three questions: Which one can reach a first sale faster? Which one fits your actual week? Which one would you still enjoy on a hard day? The honest answers usually make the choice obvious.",
            "You are not marrying this idea forever. You are making a 90-Day Commitment: 90 focused days, with a real test in Stage 2. If the test fails, you'll know from evidence — and you can return to your scored list.",
            "Now write your One-Paragraph Business Snapshot using the template in the downloads: 'I help [who] solve [problem] by offering [what you sell], so they can [result]. I'm the right person for this because [your experience/advantage].' This paragraph gets refined through every later stage — it becomes your future sales page opening, and your answer when someone asks, 'So, what's your business?'",
            "Check it with the Copilot: 'Here is my snapshot draft — read it back to me in plain words and tell me if a stranger would understand what I sell, who it's for, and why me.' Then Stage 2 (Validate) takes your chosen idea and tests it against the real market before you build anything big.",
            "Checklist — tick these off before you move on:",
            "☐ I chose ONE idea and committed to it for the next 90 days.",
            "☐ I wrote my One-Paragraph Business Snapshot using the template.",
            "☐ A stranger could read my snapshot and understand my business.",
            "☐ My chosen idea's Validator score is 60+ and saved in my account.",
            "☐ Stage 1 complete — Stage 2 (Validate) unlocked.",
          ],
        },
      ],
    },
  ],
  downloads: [
    { label: "Problem Hunter Worksheet", kind: "Worksheet", assetId: "WS-004" },
    { label: "Skills & Assets Inventory", kind: "Worksheet", assetId: "WS-005" },
    { label: "Idea List Sheet", kind: "Template", assetId: "TP-004" },
    { label: "Business Idea Scorecard", kind: "Worksheet", assetId: "WS-006" },
    { label: "One-Paragraph Business Snapshot", kind: "Template", assetId: "TP-005" },
  ],
  relatedAssetIds: [],
  addedOn: "2026-12-29",
  featured: true,
};

function builderOverviewCourse(
  id: string,
  title: string,
  subtitle: string,
  level: SkillLevel,
  summary: string,
  objectives: string[],
  moduleTitle: string,
  lessonTitle: string,
  lessonSummary: string,
  lessonBody: string[],
): Course {
  return {
    id,
    title,
    subtitle,
    category: "Entrepreneurship",
    level,
    minutes: 3,
    summary,
    objectives,
    instructor: hostA,
    modules: [
      {
        id: `${id}-m1`,
        title: moduleTitle,
        summary: lessonSummary,
        lessons: [
          {
            id: `${id}-m1-l1`,
            title: lessonTitle,
            kind: "reading",
            minutes: 3,
            summary: lessonSummary,
            body: lessonBody,
          },
        ],
      },
    ],
    downloads: [],
    relatedAssetIds: [],
    addedOn: "2026-12-29",
  };
}

const builderStage2 = builderOverviewCourse(
  "builder-stage-2-validate",
  "Stage 2: Validate",
  "Test your idea against the real market before you build anything big",
  "Beginner",
  "Stage 2 takes the idea you committed to in Stage 1 and checks it against reality: market research, a competitor scan, and a first-customer plan, with the AI research assistant doing the heavy lifting. The stage is complete when you have evidence, not opinions — documented research and a first-customer plan — and you've made an honest call: go, adjust, or return to your scored list.",
  [
    "Research your market and name your real competitors",
    "Gather evidence of demand from real people, not assumptions",
    "Write a first-customer plan: who you'll approach first, and what you'll say",
    "Make a go / adjust / return decision based on evidence",
  ],
  "Validate: Prove the demand is real",
  "Stage 2 Overview: Validate Before You Build",
  "What Validate is for, what you'll do in it, and the evidence you need to collect before moving to Set Up.",
  [
    "Stage 2 takes the idea you committed to in Stage 1 and tests it against the real market — before you build anything big. A score in the Validator is a good start; this stage replaces opinion with evidence.",
    "Here's the work: study who already sells to your customer — what they charge, what customers praise, and where they fall short. Gather real signs of demand from conversations, communities, and the questions people are already asking. Then write a first-customer plan: the specific people you will approach first, and what you will say to them. The AI research assistant helps with all three.",
    "Stage 2 is complete when you have evidence, not opinions: documented market and competitor research, plus a first-customer plan you can act on. Then you make an honest call — go, adjust the idea, or return to your scored list from Stage 1. A 'no' at this stage is cheap; a 'no' after you've built everything is expensive.",
    "Full lessons in production — the complete Stage 2 lessons, templates, and checklists are being produced and will appear here. Your next step today: finish Stage 1 — a committed idea scoring 60+ in the Validator and your One-Paragraph Business Snapshot saved.",
  ],
);

const builderStage3 = builderOverviewCourse(
  "builder-stage-3-setup",
  "Stage 3: Set Up",
  "Name it, brand it, register it, price it",
  "Beginner",
  "Stage 3 turns your validated idea into a real, presentable business: choose a name, build a simple brand kit with AI, work through the registration checklist for where you live, and set a starting price with the pricing calculator. The stage is complete when your business has a name and brand basics, your registration steps are done or scheduled, and your first price is written down.",
  [
    "Choose a business name you can actually use and grow with",
    "Create a simple brand kit: logo direction, colours, voice",
    "Work through the registration and setup checklist for your location",
    "Set a starting price using the pricing calculator",
  ],
  "Set Up: Make it real",
  "Stage 3 Overview: Name, Brand, Registration, Price",
  "What Set Up covers, and the four foundations your business needs before you build the offer.",
  [
    "Stage 3 turns your validated idea into a real, presentable business. Until now everything lived in notes and scores; this stage gives it a name, a face, and a legal footing.",
    "Here's the work: choose a name you can use and grow with, and check it's available. Build a simple brand kit with the AI brand kit generator — logo direction, colours, and the voice you'll use everywhere. Work through the registration checklist for where you live, step by step. And set a starting price with the pricing calculator, based on your costs and the value to the customer — not a guess.",
    "Stage 3 is complete when your business has a name and brand basics in place, your registration steps are done or scheduled, and your first price is written down. It doesn't need to be perfect — it needs to be real enough that a customer can take you seriously.",
    "Full lessons in production — the complete Stage 3 lessons, templates, and checklists are being produced and will appear here. Your next step today: complete Stage 2 with your research and first-customer plan, so you're setting up an idea the market has already responded to.",
  ],
);

const builderStage4 = builderOverviewCourse(
  "builder-stage-4-offer",
  "Stage 4: Build the Offer",
  "Design the offer and write the page that sells it",
  "Intermediate",
  "Stage 4 turns your set-up business into something buyable: design the offer (who it's for, the problem, the promise, what's included), build a price ladder, and draft your sales page with the AI copywriter. The stage is complete when your offer is written down in one clear document and your sales page draft exists and reads clearly to a stranger.",
  [
    "Design your offer: customer, problem, promise, contents",
    "Build a price ladder with a clear entry point and next step",
    "Draft a sales page that answers the buyer's real questions",
    "Check your offer the way a sceptical customer would",
  ],
  "Build the Offer: Package what you sell",
  "Stage 4 Overview: Offer Design and Your Sales Page",
  "What Build the Offer covers, and the two documents — offer and sales page — you leave this stage with.",
  [
    "Stage 4 turns your set-up business into something buyable. People don't buy 'a business' — they buy a specific offer: a clear promise, for a specific person, at a stated price.",
    "Here's the work: design the offer with the offer designer — who it's for, the problem it solves, the promise, and exactly what's included. Build a price ladder so customers have a sensible first step and a natural next step. Then draft your sales page with the AI copywriter, answering the questions a real buyer asks: Is this for me? What do I get? Why should I trust you? What does it cost?",
    "Stage 4 is complete when your offer is written down in one clear document and your sales page draft exists — and a stranger who's never met you can read it and understand what they'd be buying. That page becomes the centre of your launch in Stage 5.",
    "Full lessons in production — the complete Stage 4 lessons, templates, and checklists are being produced and will appear here. Your next step today: finish Stage 3 — name, brand basics, registration steps, and your starting price — so the offer has a real business behind it.",
  ],
);

const builderStage5 = builderOverviewCourse(
  "builder-stage-5-launch",
  "Stage 5: Launch",
  "A 14-day plan that puts your offer in front of people",
  "Intermediate",
  "Stage 5 puts your offer in front of real people with a simple 14-day launch plan: a content calendar, your first posts created with AI, and a daily rhythm you can actually keep up. The stage is complete when your launch plan is scheduled, your first content is published, and your first-customer list from Stage 2 has been contacted.",
  [
    "Build a 14-day launch plan you can actually follow",
    "Create a simple content calendar around your offer",
    "Publish your first launch posts with AI assistance",
    "Contact your first-customer list from Stage 2",
  ],
  "Launch: Put it in front of people",
  "Stage 5 Overview: Your 14-Day Launch",
  "What Launch covers, and how a calm, planned two weeks beats a single big announcement.",
  [
    "Stage 5 puts your offer in front of real people. Most first launches fail quietly because they were one announcement and a hope — this stage replaces that with a plan: 14 days, a clear rhythm, and content that leads to your sales page.",
    "Here's the work: build your 14-day launch plan day by day. Create a content calendar around your offer — the problem, the story, the proof, the invitation. Produce your first posts with AI doing the heavy lifting, in your voice. And work your first-customer list from Stage 2: personal messages to real people beat broadcasting to strangers.",
    "Stage 5 is complete when your launch plan is scheduled, your first content is published, and every person on your first-customer list has heard from you. Whatever the result — sales, questions, or silence — it's data Stage 6 teaches you to use.",
    "Full lessons in production — the complete Stage 5 lessons, templates, and checklists are being produced and will appear here. Your next step today: finish Stage 4 — a written offer and a sales page draft — because a launch with nothing to link to is just noise.",
  ],
);

const builderStage6 = builderOverviewCourse(
  "builder-stage-6-sell",
  "Stage 6: Sell",
  "Conversations that turn interest into customers",
  "Intermediate",
  "Stage 6 turns launch attention into customers: sales scripts for calls and chats, DM and email templates, and honest ways to handle the objections every beginner hears — practised with the AI role-play coach before you face a real buyer. The stage is complete when your scripts and templates are ready and you've held your first real sales conversations.",
  [
    "Use a simple sales conversation structure that doesn't feel pushy",
    "Prepare DM and email templates for the questions you actually get",
    "Handle common objections honestly, without discounting by default",
    "Practise with the AI role-play coach before real conversations",
  ],
  "Sell: Turn interest into customers",
  "Stage 6 Overview: Selling Without Being Pushy",
  "What Sell covers, and why a prepared conversation beats talent and pressure.",
  [
    "Stage 6 turns launch attention into customers. Interest is not revenue — the bridge between them is a conversation, and conversations go better when you've prepared for them.",
    "Here's the work: learn a calm sales conversation structure — understand the problem, show the fit, state the price, agree the next step. Prepare DM and email templates for the questions you actually receive, so you're never starting from a blank screen. Learn honest responses to the objections every beginner hears — price, timing, 'let me think about it' — and practise them with the AI role-play coach before a real buyer is on the other side.",
    "Stage 6 is complete when your scripts and templates are ready and you've held your first real sales conversations. Selling is a skill built by reps, and this stage is where the reps start — with support, not pressure tactics.",
    "Full lessons in production — the complete Stage 6 lessons, templates, and checklists are being produced and will appear here. Your next step today: complete Stage 5's launch, so you have real interest — and real questions — to sell to.",
  ],
);

const builderStage7 = builderOverviewCourse(
  "builder-stage-7-grow",
  "Stage 7: Grow",
  "Systems, help, and steady improvement",
  "Advanced",
  "Stage 7 makes your business sustainable: turn what works into simple systems, decide what help to bring in first, learn the basics of paid advertising, and run a weekly scale dashboard review with the AI business advisor. The stage is complete when your core processes are documented, your weekly numbers review is running, and your first growth lever is chosen and being tested.",
  [
    "Turn repeat work into simple, documented systems",
    "Decide what to delegate or hire first — and what to stop doing",
    "Understand paid advertising basics before spending anything",
    "Run a weekly numbers review and pick one improvement at a time",
  ],
  "Grow: Build a business that lasts",
  "Stage 7 Overview: Systems, Help, and the Weekly Review",
  "What Grow covers, and how small, steady system improvements compound.",
  [
    "Stage 7 makes your business sustainable. You've decided, validated, set up, built, launched, and sold — now the work is turning what worked once into what works every week, without the business depending on your memory and your energy alone.",
    "Here's the work: turn your repeat tasks into simple documented systems, so quality doesn't drop when you're busy. Decide what help to bring in first — and what to stop doing entirely. Learn the basics of paid advertising before spending anything, so a test budget is a test, not a gamble. And set up your scale dashboard: a small set of numbers you review every week with the AI business advisor, choosing one improvement at a time.",
    "Stage 7 is complete when your core processes are documented, your weekly numbers review is running, and your first growth lever — help, systems, or a careful ads test — is chosen and being tested. Growth from here is a rhythm, not an event: review, improve, repeat.",
    "Full lessons in production — the complete Stage 7 lessons, templates, and checklists are being produced and will appear here. Your next step today: complete Stage 6 with real sales conversations behind you — growth systems only help a business that already sells.",
  ],
);

const builderCourses: Course[] = [
  builderStage1,
  builderStage2,
  builderStage3,
  builderStage4,
  builderStage5,
  builderStage6,
  builderStage7,
];

export const courses: Course[] = [...seedCourses, ...builderCourses];

export const learningPaths: LearningPath[] = [
  {
    slug: "builder-path",
    title: "Business Builder Path",
    tagline: "Build a real business, stage by stage — Decide, Validate, Set Up, Build the Offer, Launch, Sell, Grow.",
    description:
      "The guided path through the whole build. Start with one scored idea in Decide, prove demand in Validate, set the business up properly, design the offer, launch it in 14 days, learn to sell it, then grow it with systems. Each stage pairs lessons with an AI tool, templates, and a checklist — and completing a stage sets up the next.",
    outcome: "A real business, built stage by stage — from a scored idea to a growing operation",
    level: "Beginner",
    estimatedTime: "7 stages · self-paced",
    courseIds: [
      "builder-stage-1-decide",
      "builder-stage-2-validate",
      "builder-stage-3-setup",
      "builder-stage-4-offer",
      "builder-stage-5-launch",
      "builder-stage-6-sell",
      "builder-stage-7-grow",
    ],
    demoProgress: 0,
    accent: "from-primary/20 to-primary/5",
  },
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