export type AssetType =
  | "Framework"
  | "Worksheet"
  | "Prompt"
  | "Diagram"
  | "Template"
  | "Dashboard"
  | "Case Study"
  | "Business System"
  | "Course"
  | "Download";

/** Effort level shown on cards and used as a vault filter. */
export type AssetDifficulty = "Beginner" | "Intermediate" | "Advanced";

/** Publishing workflow states. */
export type AssetStatus = "Draft" | "In Review" | "Approved" | "Published" | "Archived";

export interface Asset {
  id: string;
  /** Permanent URL-safe handle, unique across the catalogue. */
  slug?: string | undefined;
  title: string;
  subtitle: string;
  type: AssetType;
  category: string;
  version: string;
  status: AssetStatus;
  tags: string[];
  summary: string;
  /** Long-form description shown on the detail page. Falls back to summary. */
  description?: string | undefined;
  purpose: string;
  whyItMatters: string;
  whenToUse: string;
  steps: string[];
  aiPrompt: string;
  example: string;
  mistakes: string[];
  related: string[];
  createdAt: string;
  updatedAt: string;
  /** Stored metadata — falls back to derived values when absent. */
  difficulty?: AssetDifficulty | undefined;
  estimatedMinutes?: number | undefined;
  featured?: boolean | undefined;
  downloadUrl?: string | null;
  sortOrder?: number | undefined;
  /** Publishing workflow metadata. */
  author?: string | undefined;
  reviewer?: string | null;
  publishedAt?: string | null;
  /** Catalogue placement and presentation. */
  collectionSlug?: string | null;
  thumbnailUrl?: string | null;
  heroImageUrl?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  visibility?: string | undefined;
  /** True when the premium body content is withheld (no entitlement). */
  locked?: boolean;
}

export const ASSET_TYPES: AssetType[] = [
  "Framework",
  "Worksheet",
  "Prompt",
  "Diagram",
  "Template",
  "Dashboard",
  "Case Study",
  "Business System",
  "Course",
  "Download",
];

/** Plural collection label for each asset type. */
export const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  Framework: "Frameworks",
  Worksheet: "Worksheets",
  Prompt: "Prompt Libraries",
  Diagram: "Diagrams",
  Template: "Templates",
  Dashboard: "Dashboards",
  "Case Study": "Case Studies",
  "Business System": "Business Systems",
  Course: "Courses",
  Download: "Downloads",
};

export const ASSET_STATUSES: AssetStatus[] = [
  "Draft",
  "In Review",
  "Approved",
  "Published",
  "Archived",
];

/**
 * Demo-only seed data. No customer data, no analytics, no real records.
 */
export const assets: Asset[] = [
  {
    id: "FW-001",
    title: "A.I.M. Framework™",
    subtitle: "Assess • Implement • Measure",
    type: "Framework",
    category: "Strategy",
    version: "1.0",
    status: "Published",
    tags: ["strategy", "ai adoption", "operations"],
    summary:
      "A three-stage loop for introducing AI into a business without breaking what already works.",
    purpose:
      "Give founders a repeatable way to decide where AI belongs, put it into practice, and prove whether it actually helped.",
    whyItMatters:
      "Most AI adoption fails because tools are bought before problems are defined. A.I.M. forces the problem to come first and the measurement to come last.",
    whenToUse:
      "Use at the start of any AI initiative, or when your team is experimenting with tools but cannot show results.",
    steps: [
      "Assess: list the ten tasks that consume the most time this month and score each on volume, repetition, and risk.",
      "Assess: pick the top two tasks where a mistake is cheap and the volume is high.",
      "Implement: write one prompt or workflow per task and run it against last week's real work.",
      "Implement: document the input, the prompt, and the acceptable output standard.",
      "Measure: compare time spent, quality, and rework against the manual baseline after two weeks.",
      "Repeat: keep, refine, or retire each workflow, then return to Assess.",
    ],
    aiPrompt:
      "You are an operations strategist. I will describe my business and my weekly tasks. Score each task on volume, repetition, error tolerance, and time cost, then rank the top three candidates for AI automation. For the top candidate, write the workflow, the exact prompt, and the metric I should track. Business: [describe]. Tasks: [list].",
    example:
      "A freelance consultant assessed proposal writing as high volume and low risk, implemented a single proposal prompt with a fixed structure, and measured a drop from 90 to 25 minutes per proposal over two weeks.",
    mistakes: [
      "Choosing tools before defining the task.",
      "Automating a high-risk task first.",
      "Skipping the baseline, which makes measurement meaningless.",
    ],
    related: ["FW-002", "FW-007", "WS-001"],
    createdAt: "2026-01-08",
    updatedAt: "2026-06-14",
  },
  {
    id: "FW-002",
    title: "BUILD Framework™",
    subtitle: "Brainstorm • Understand • Implement • Launch • Develop",
    type: "Framework",
    category: "Launch",
    version: "1.1",
    status: "Published",
    tags: ["launch", "product", "validation"],
    summary: "A five-stage path from raw idea to a launched offer that keeps improving after launch.",
    purpose:
      "Move an idea through validation and into market without stalling in endless planning or launching something nobody asked for.",
    whyItMatters:
      "Ideas die in the gap between brainstorming and shipping. BUILD gives that gap a structure with a defined exit at every stage.",
    whenToUse: "Use when starting a new product, service, or offer from scratch.",
    steps: [
      "Brainstorm: generate twenty offer ideas against one audience, no filtering.",
      "Understand: interview five people in that audience and record the words they use for the problem.",
      "Implement: build the smallest version that solves the problem end to end.",
      "Launch: publish with one clear promise, one price, and one call to action.",
      "Develop: collect feedback for thirty days and ship one improvement per week.",
    ],
    aiPrompt:
      "Act as a launch strategist. Take my idea and run it through BUILD. For each stage give me concrete deliverables, a definition of done, and the single question I must answer before moving on. Idea: [describe]. Audience: [describe].",
    example:
      "A designer brainstormed twenty offers, understood that clients wanted brand kits rather than logos, implemented a fixed-scope kit, launched at one price, and developed it into three tiers over a quarter.",
    mistakes: [
      "Skipping Understand and building on assumptions.",
      "Launching with three offers instead of one.",
      "Treating launch as the finish line.",
    ],
    related: ["FW-001", "FW-006", "TP-001"],
    createdAt: "2026-01-15",
    updatedAt: "2026-06-28",
  },
  {
    id: "FW-003",
    title: "SCALE Framework™",
    subtitle: "Simplify • Create Systems • Automate • Lead • Expand",
    type: "Framework",
    category: "Growth",
    version: "1.0",
    status: "Published",
    tags: ["scale", "systems", "automation"],
    summary: "A sequencing model that makes growth repeatable instead of exhausting.",
    purpose: "Take a business that works because of you and turn it into one that works without you.",
    whyItMatters:
      "Scaling complexity multiplies problems. Simplifying before automating means you never automate waste.",
    whenToUse: "Use when demand is outgrowing your capacity or delivery quality is slipping.",
    steps: [
      "Simplify: cut the offers, channels, and tools that produce under ten percent of revenue.",
      "Create Systems: document the remaining core processes as checklists with owners.",
      "Automate: apply AI and tooling to the documented steps, never the undocumented ones.",
      "Lead: hand each system to a person or agent with a clear standard of done.",
      "Expand: add one new channel or offer only once the current system runs unattended for thirty days.",
    ],
    aiPrompt:
      "You are a systems consultant. Audit my business against SCALE. Identify what to cut, which three processes to document first, which steps are safe to automate, and what to hand off. Business: [describe]. Current offers: [list]. Weekly workload: [describe].",
    example:
      "An agency cut four service lines to one, documented onboarding as a twelve-step checklist, automated intake and reporting, and expanded into a retainer tier after the system ran clean for a month.",
    mistakes: [
      "Automating a broken process.",
      "Expanding before delegation works.",
      "Documenting in prose instead of checklists.",
    ],
    related: ["FW-007", "WS-004", "DG-002"],
    createdAt: "2026-01-22",
    updatedAt: "2026-07-02",
  },
  {
    id: "FW-004",
    title: "PROMPT+ Framework™",
    subtitle: "Purpose • Role • Objective • Context • Parameters • Target Output • Self-Review",
    type: "Framework",
    category: "AI Prompting",
    version: "1.2",
    status: "Published",
    tags: ["prompting", "ai", "quality"],
    summary: "A seven-part prompt structure that produces consistent, usable output on the first try.",
    purpose: "Replace guesswork prompting with a repeatable structure any team member can follow.",
    whyItMatters:
      "Weak output is almost always a missing constraint, not a weak model. PROMPT+ makes the missing part obvious.",
    whenToUse: "Use for any prompt you expect to run more than once.",
    steps: [
      "Purpose: state the business outcome the output serves.",
      "Role: assign the expertise the model should adopt.",
      "Objective: define the single deliverable.",
      "Context: supply audience, constraints, and source material.",
      "Parameters: set length, tone, format, and things to avoid.",
      "Target Output: show the exact structure you want returned.",
      "Self-Review: ask the model to critique and revise its own draft against your criteria.",
    ],
    aiPrompt:
      "Rewrite the prompt below using the PROMPT+ structure with clearly labelled sections for Purpose, Role, Objective, Context, Parameters, Target Output, and Self-Review. Then explain which section was weakest in the original. Prompt: [paste].",
    example:
      "A vague request for 'social captions' became a structured prompt specifying role, audience, five captions, 120 characters each, and a self-review pass against a brand tone list.",
    mistakes: [
      "Giving a role but no objective.",
      "Describing the format instead of showing it.",
      "Dropping the self-review step to save tokens.",
    ],
    related: ["PR-001", "PR-002", "WS-005"],
    createdAt: "2026-02-02",
    updatedAt: "2026-07-11",
  },
  {
    id: "FW-005",
    title: "VISION Matrix™",
    subtitle: "Current State • Future State • Obstacles • Opportunities • Actions",
    type: "Framework",
    category: "Strategy",
    version: "1.0",
    status: "Published",
    tags: ["planning", "strategy", "goals"],
    summary: "A five-column planning matrix that turns an ambition into a dated action list.",
    purpose: "Close the distance between where the business is and where you say it is going.",
    whyItMatters:
      "Vision statements fail without an honest current state. The matrix keeps both ends visible on one page.",
    whenToUse: "Use at quarterly planning, or before committing to a major new direction.",
    steps: [
      "Current State: record revenue, offers, capacity, and audience as they are today.",
      "Future State: describe the same five measures twelve months out in specific numbers.",
      "Obstacles: list what structurally blocks each measure.",
      "Opportunities: list existing assets, audiences, and skills you are underusing.",
      "Actions: assign one action per obstacle with an owner and a date.",
    ],
    aiPrompt:
      "Build a VISION Matrix for my business with the columns Current State, Future State, Obstacles, Opportunities, and Actions. Challenge any future state that is not measurable. Business snapshot: [describe]. Twelve-month ambition: [describe].",
    example:
      "A course creator mapped 900 subscribers today to 5,000 in a year, identified publishing inconsistency as the obstacle, and committed to one dated weekly action.",
    mistakes: [
      "Writing an aspirational current state.",
      "Listing obstacles without owners.",
      "More than five actions per quarter.",
    ],
    related: ["WS-002", "FW-010", "TP-002"],
    createdAt: "2026-02-10",
    updatedAt: "2026-05-30",
  },
  {
    id: "FW-006",
    title: "OFFER Blueprint™",
    subtitle: "Problem • Solution • Benefits • Proof • Pricing • Call to Action",
    type: "Framework",
    category: "Offers",
    version: "1.1",
    status: "Published",
    tags: ["offers", "positioning", "sales"],
    summary: "A six-part structure for building an offer that explains itself.",
    purpose: "Make the value of an offer obvious before a sales conversation happens.",
    whyItMatters: "Most offers fail on clarity, not price. The blueprint exposes the missing element.",
    whenToUse: "Use when creating a new offer or when an existing one is not converting.",
    steps: [
      "Problem: state the problem in the customer's own words.",
      "Solution: describe what they receive, concretely.",
      "Benefits: translate each deliverable into an outcome.",
      "Proof: attach evidence you actually have — work samples, process, guarantees.",
      "Pricing: present one price with a clear scope boundary.",
      "Call to Action: define exactly one next step.",
    ],
    aiPrompt:
      "Structure my offer using the OFFER Blueprint. Flag any benefit that is really a feature and any proof claim I have not substantiated. Offer: [describe]. Audience: [describe]. Price: [amount].",
    example:
      "A bookkeeper restructured a vague 'financial support' service into a fixed monthly close with a named deliverable, one price, and a single booking link.",
    mistakes: [
      "Listing features as benefits.",
      "Inventing proof you do not have.",
      "Offering three next steps at once.",
    ],
    related: ["FW-002", "TP-003", "WS-003"],
    createdAt: "2026-02-18",
    updatedAt: "2026-07-19",
  },
  {
    id: "FW-007",
    title: "MOMENTUM Loop™",
    subtitle: "Plan • Execute • Measure • Improve • Repeat",
    type: "Framework",
    category: "Operations",
    version: "1.0",
    status: "Published",
    tags: ["operations", "cadence", "improvement"],
    summary: "A weekly operating loop that keeps progress compounding instead of restarting.",
    purpose: "Give a solo founder or small team a rhythm that survives a bad week.",
    whyItMatters: "Consistency beats intensity. A loop makes progress a default rather than a decision.",
    whenToUse: "Use as your standing weekly cadence across every active project.",
    steps: [
      "Plan: choose three outcomes for the week, no more.",
      "Execute: block time for each outcome before anything else enters the calendar.",
      "Measure: at week's end record what shipped and what did not.",
      "Improve: change one process detail based on what blocked you.",
      "Repeat: carry unfinished outcomes forward explicitly, never silently.",
    ],
    aiPrompt:
      "Act as my weekly operating partner. Given my goals and last week's results, propose three outcomes for this week, a time-blocked schedule, and one process improvement. Goals: [describe]. Last week: [describe].",
    example:
      "A creator ran the loop for eight weeks, cut planned outcomes from seven to three, and doubled the completion rate.",
    mistakes: [
      "Planning more than three outcomes.",
      "Measuring effort rather than shipped work.",
      "Changing several processes at once.",
    ],
    related: ["FW-003", "WS-006", "DG-003"],
    createdAt: "2026-03-01",
    updatedAt: "2026-07-25",
  },
  {
    id: "FW-008",
    title: "AUTHORITY Ladder™",
    subtitle: "Unknown • Visible • Trusted • Recognized • Authority",
    type: "Framework",
    category: "Brand",
    version: "1.0",
    status: "Published",
    tags: ["brand", "audience", "content"],
    summary: "A five-rung model for building market credibility in the right order.",
    purpose: "Show which credibility work matters now instead of chasing every visibility tactic.",
    whyItMatters:
      "Authority is sequential. Speaking opportunities and referrals arrive after trust, not before it.",
    whenToUse: "Use when planning content, partnerships, or personal brand investment.",
    steps: [
      "Locate your current rung honestly using audience and inbound signals.",
      "Unknown to Visible: publish consistently in one channel for ninety days.",
      "Visible to Trusted: publish work product — teardowns, processes, results.",
      "Trusted to Recognized: collaborate with peers who already hold attention.",
      "Recognized to Authority: create the reference asset others cite.",
    ],
    aiPrompt:
      "Assess which rung of the AUTHORITY Ladder I am on based on the signals below, then give me a ninety-day plan to reach the next rung with weekly actions. Signals: [describe audience, inbound, publishing history].",
    example:
      "A consultant at 'Visible' shifted from tips to published client processes and began receiving inbound referrals within a quarter.",
    mistakes: [
      "Chasing partnerships while still unknown.",
      "Publishing opinions with no work product.",
      "Switching channels every month.",
    ],
    related: ["FW-009", "TP-004", "PR-004"],
    createdAt: "2026-03-12",
    updatedAt: "2026-06-09",
  },
  {
    id: "FW-009",
    title: "CONTENT Engine™",
    subtitle: "Research • Create • Publish • Measure • Repurpose",
    type: "Framework",
    category: "Marketing",
    version: "1.1",
    status: "Published",
    tags: ["content", "marketing", "repurposing"],
    summary: "A production system that turns one research cycle into a month of publishing.",
    purpose: "Remove the blank page from content production and make output predictable.",
    whyItMatters: "Content stalls on ideation. Front-loading research separates thinking from making.",
    whenToUse: "Use when content output is inconsistent or dependent on inspiration.",
    steps: [
      "Research: collect twenty real audience questions from calls, comments, and search.",
      "Create: batch four cornerstone pieces answering the highest-value questions.",
      "Publish: schedule to a fixed weekly slot per channel.",
      "Measure: track saves, replies, and inbound rather than raw impressions.",
      "Repurpose: split each cornerstone into five short assets for secondary channels.",
    ],
    aiPrompt:
      "You are a content strategist. Turn the audience questions below into four cornerstone pieces with outlines, then split each into five repurposed short-form assets with hooks. Questions: [paste]. Channels: [list]. Tone: [describe].",
    example:
      "A coach turned twenty sales-call questions into four long posts and twenty short assets, filling a month of publishing in one afternoon.",
    mistakes: [
      "Creating before researching.",
      "Optimising for impressions.",
      "Repurposing by copy-paste rather than reformatting.",
    ],
    related: ["FW-008", "PR-003", "TP-004"],
    createdAt: "2026-03-20",
    updatedAt: "2026-07-30",
  },
  {
    id: "FW-010",
    title: "DECISION Matrix™",
    subtitle: "Impact • Effort • Cost • Risk • Time",
    type: "Framework",
    category: "Strategy",
    version: "1.0",
    status: "Published",
    tags: ["decisions", "prioritisation", "planning"],
    summary: "A five-factor scoring grid for choosing between competing opportunities.",
    purpose: "Replace instinct-led prioritisation with a comparable score you can defend later.",
    whyItMatters:
      "Founders default to the most exciting option. Scoring surfaces the one with the best return per unit of effort.",
    whenToUse: "Use whenever three or more options compete for the same quarter.",
    steps: [
      "List every live option as a single sentence.",
      "Score Impact and Effort from one to five.",
      "Score Cost, Risk, and Time from one to five, where five is worst.",
      "Calculate impact minus the average of the four cost factors.",
      "Commit to the top option and formally park the rest for a quarter.",
    ],
    aiPrompt:
      "Score these options on Impact, Effort, Cost, Risk, and Time from one to five, show the calculation, rank them, and explain the top choice in three sentences. Options: [list]. Constraints: [describe].",
    example:
      "A studio compared a new service, a course, and a partnership; the partnership scored highest on impact-to-effort and the other two were parked.",
    mistakes: [
      "Scoring options you would never actually do.",
      "Ignoring the score when it disagrees with you.",
      "Failing to park the losing options explicitly.",
    ],
    related: ["FW-005", "WS-002", "DG-004"],
    createdAt: "2026-04-02",
    updatedAt: "2026-07-08",
  },

  // Worksheets
  {
    id: "WS-001",
    title: "AI Opportunity Audit Worksheet",
    subtitle: "Map every task worth automating",
    type: "Worksheet",
    category: "Operations",
    version: "1.0",
    status: "Published",
    tags: ["audit", "automation", "operations"],
    summary: "A scored inventory of weekly tasks that reveals your best three AI candidates.",
    purpose: "Turn a vague sense of 'we should use AI' into a ranked, evidence-based shortlist.",
    whyItMatters: "Ranking by volume and risk prevents wasted effort on rare or fragile tasks.",
    whenToUse: "Use in the Assess stage of the A.I.M. Framework, once per quarter.",
    steps: [
      "List every recurring task from the last two weeks.",
      "Record frequency, minutes per run, and error tolerance.",
      "Score each on repetition and value.",
      "Shortlist the top three and note the current manual baseline.",
    ],
    aiPrompt:
      "Here is my task inventory with frequency and time. Score each for AI suitability, rank the top three, and state the baseline metric I should capture before automating. Inventory: [paste].",
    example: "A studio owner found 6.5 hours a week in proposal and invoice preparation alone.",
    mistakes: ["Listing projects instead of tasks.", "Guessing time instead of measuring it."],
    related: ["FW-001", "WS-004", "PR-001"],
    createdAt: "2026-01-10",
    updatedAt: "2026-06-16",
  },
  {
    id: "WS-002",
    title: "Quarterly Planning Worksheet",
    subtitle: "Ninety days, three outcomes",
    type: "Worksheet",
    category: "Strategy",
    version: "1.1",
    status: "Published",
    tags: ["planning", "goals", "quarterly"],
    summary: "A single-page plan that converts a quarterly ambition into weekly commitments.",
    purpose: "Keep a quarter focused on three outcomes with visible weekly progress.",
    whyItMatters: "Quarters drift when goals are not decomposed into weeks.",
    whenToUse: "Use in the final week of every quarter.",
    steps: [
      "Review last quarter's results honestly.",
      "Choose three outcomes with numeric targets.",
      "Decompose each into weekly milestones.",
      "Name the one thing you will stop doing.",
    ],
    aiPrompt:
      "Turn these three quarterly outcomes into twelve weekly milestones with measurable checkpoints and flag any week that is overloaded. Outcomes: [list]. Available hours per week: [number].",
    example: "A founder reduced eleven quarterly goals to three and finished all three.",
    mistakes: ["More than three outcomes.", "No stop-doing decision."],
    related: ["FW-005", "FW-010", "TP-002"],
    createdAt: "2026-02-12",
    updatedAt: "2026-07-04",
  },
  {
    id: "WS-003",
    title: "Offer Clarity Worksheet",
    subtitle: "Say what you sell in one sentence",
    type: "Worksheet",
    category: "Offers",
    version: "1.0",
    status: "Published",
    tags: ["offers", "positioning", "copy"],
    summary: "A guided sheet that produces a one-sentence offer statement and scope boundary.",
    purpose: "Force clarity on who the offer is for, what it delivers, and what it excludes.",
    whyItMatters: "Unclear scope creates discounting, scope creep, and slow sales.",
    whenToUse: "Use before writing any sales page or pitch.",
    steps: [
      "Write the customer problem in their words.",
      "List deliverables and their outcomes side by side.",
      "Define what is explicitly out of scope.",
      "Compose the one-sentence statement and test it on someone outside your field.",
    ],
    aiPrompt:
      "Draft five one-sentence offer statements from the details below, then critique each for vagueness and pick the strongest. Problem: [text]. Deliverables: [list]. Out of scope: [list].",
    example: "A developer replaced 'web solutions' with a fixed two-week launch site at one price.",
    mistakes: ["Skipping out-of-scope.", "Writing for peers instead of buyers."],
    related: ["FW-006", "TP-003", "PR-005"],
    createdAt: "2026-02-22",
    updatedAt: "2026-06-21",
  },
  {
    id: "WS-004",
    title: "Process Documentation Worksheet",
    subtitle: "Turn what you do into a checklist",
    type: "Worksheet",
    category: "Systems",
    version: "1.0",
    status: "Published",
    tags: ["systems", "sop", "delegation"],
    summary: "A template for capturing a core process as a delegable checklist with a standard of done.",
    purpose: "Make a process transferable without you in the room.",
    whyItMatters: "You cannot automate or delegate what only exists in your head.",
    whenToUse: "Use in the Create Systems stage of SCALE, before any automation.",
    steps: [
      "Record yourself completing the process once.",
      "Write each action as an imperative step.",
      "Add the decision rule wherever judgement is required.",
      "Define the standard of done and the owner.",
    ],
    aiPrompt:
      "Convert this transcript of me completing a process into a numbered checklist with decision rules and a clear standard of done. Transcript: [paste].",
    example: "Client onboarding became a twelve-step checklist handed to a contractor in a week.",
    mistakes: ["Writing prose.", "Omitting decision rules."],
    related: ["FW-003", "DG-002", "TP-001"],
    createdAt: "2026-03-05",
    updatedAt: "2026-07-01",
  },
  {
    id: "WS-005",
    title: "Prompt Design Worksheet",
    subtitle: "Build reusable prompts with PROMPT+",
    type: "Worksheet",
    category: "AI Prompting",
    version: "1.2",
    status: "Published",
    tags: ["prompting", "ai", "templates"],
    summary: "A fill-in sheet that walks each PROMPT+ section and ends with a reusable prompt.",
    purpose: "Standardise prompt quality across everyone in the business.",
    whyItMatters: "A shared prompt structure makes results reviewable rather than personal.",
    whenToUse: "Use whenever a prompt will be reused or shared with a teammate.",
    steps: [
      "Complete each PROMPT+ section in order.",
      "Paste an example of ideal output.",
      "Run the prompt three times and note variance.",
      "Tighten the weakest section and save to your library.",
    ],
    aiPrompt:
      "Review my completed PROMPT+ worksheet, identify the two weakest sections, rewrite them, and return the final production-ready prompt. Worksheet: [paste].",
    example: "A support team cut reply editing time in half after standardising one prompt.",
    mistakes: ["Filling sections with placeholders.", "Never testing for variance."],
    related: ["FW-004", "PR-001", "PR-002"],
    createdAt: "2026-03-18",
    updatedAt: "2026-07-22",
  },
  {
    id: "WS-006",
    title: "Weekly Momentum Worksheet",
    subtitle: "Plan, review, and improve in twenty minutes",
    type: "Worksheet",
    category: "Operations",
    version: "1.0",
    status: "Draft",
    tags: ["weekly", "review", "cadence"],
    summary: "A two-sided weekly sheet: three outcomes on Monday, an honest review on Friday.",
    purpose: "Hold a consistent operating rhythm without a heavyweight project tool.",
    whyItMatters: "A short written review turns a bad week into information instead of guilt.",
    whenToUse: "Use every Monday and Friday alongside the MOMENTUM Loop.",
    steps: [
      "Monday: write three outcomes and block time for each.",
      "Midweek: mark blockers as they appear.",
      "Friday: record what shipped.",
      "Friday: choose one process change for next week.",
    ],
    aiPrompt:
      "Review my Friday notes, summarise what shipped versus planned, name the single biggest blocker, and propose one process change. Notes: [paste].",
    example: "A two-person team used the sheet for a quarter and cut carried-over work by half.",
    mistakes: ["Skipping the Friday review.", "Changing multiple processes at once."],
    related: ["FW-007", "TP-002", "DG-003"],
    createdAt: "2026-04-08",
    updatedAt: "2026-07-27",
  },

  // Prompts
  {
    id: "PR-001",
    title: "Business Model Diagnostic Prompt",
    subtitle: "Pressure-test how the business makes money",
    type: "Prompt",
    category: "Strategy",
    version: "1.0",
    status: "Published",
    tags: ["strategy", "diagnostic", "revenue"],
    summary: "A structured prompt that audits offers, pricing, and delivery for structural weak points.",
    purpose: "Get an outside-in critique of the business model before investing in growth.",
    whyItMatters: "Growth amplifies whatever the model already does, including its flaws.",
    whenToUse: "Use before a major growth push or pricing change.",
    steps: [
      "Paste your offers, prices, and delivery costs.",
      "Run the prompt and read the weak points without defending them.",
      "Ask for the three highest-leverage changes.",
      "Score those changes with the DECISION Matrix.",
    ],
    aiPrompt:
      "You are a business model analyst. Audit the model below for margin risk, delivery bottlenecks, concentration risk, and pricing weakness. Return a table of findings with severity, then the three highest-leverage changes with expected effect. Offers and prices: [paste]. Delivery process: [describe]. Revenue split: [describe].",
    example: "A consultancy discovered 70% of revenue came from one client and rebalanced its pipeline.",
    mistakes: ["Withholding real numbers.", "Asking for validation rather than critique."],
    related: ["FW-001", "FW-010", "WS-001"],
    createdAt: "2026-01-28",
    updatedAt: "2026-06-12",
  },
  {
    id: "PR-002",
    title: "Offer Positioning Prompt",
    subtitle: "Sharpen the promise and the proof",
    type: "Prompt",
    category: "Offers",
    version: "1.1",
    status: "Published",
    tags: ["positioning", "copy", "offers"],
    summary: "A prompt that rewrites an offer into problem-led language with honest proof.",
    purpose: "Convert feature-led descriptions into outcome-led positioning.",
    whyItMatters: "Buyers scan for their problem, not your process.",
    whenToUse: "Use when a sales page reads well but converts poorly.",
    steps: [
      "Provide the current offer copy and audience.",
      "Run the prompt and compare the three variants.",
      "Remove any claim you cannot evidence.",
      "Test the winning variant for two weeks.",
    ],
    aiPrompt:
      "Act as a positioning strategist. Rewrite the offer below in three variants, each leading with the customer problem. Mark every claim that requires proof I have not supplied. Current copy: [paste]. Audience: [describe]. Evidence available: [list].",
    example: "A course page moved from 'six modules' to the outcome and doubled its enquiry rate in testing.",
    mistakes: ["Keeping unverifiable claims.", "Testing three variants at once on low traffic."],
    related: ["FW-006", "WS-003", "TP-003"],
    createdAt: "2026-02-06",
    updatedAt: "2026-07-05",
  },
  {
    id: "PR-003",
    title: "Content Repurposing Prompt",
    subtitle: "One cornerstone into five short assets",
    type: "Prompt",
    category: "Marketing",
    version: "1.0",
    status: "Published",
    tags: ["content", "repurposing", "social"],
    summary: "Splits a long piece into channel-specific short assets without flattening the message.",
    purpose: "Multiply the reach of work you have already done.",
    whyItMatters: "Most content underperforms because it is published once, in one format.",
    whenToUse: "Use immediately after publishing any cornerstone piece.",
    steps: [
      "Paste the cornerstone piece and name the target channels.",
      "Generate five assets with distinct angles.",
      "Edit each into your own voice.",
      "Schedule across two weeks rather than one day.",
    ],
    aiPrompt:
      "Split the article below into five short-form assets, each with a different angle and a hook in the first line, formatted for the channels listed. Keep the terminology consistent with the source. Article: [paste]. Channels: [list].",
    example: "One long post became five short posts spread across a fortnight.",
    mistakes: ["Publishing all five the same day.", "Skipping the voice edit."],
    related: ["FW-009", "TP-004", "PR-004"],
    createdAt: "2026-03-22",
    updatedAt: "2026-07-14",
  },
  {
    id: "PR-004",
    title: "Authority Content Prompt",
    subtitle: "Turn client work into credible publishing",
    type: "Prompt",
    category: "Brand",
    version: "1.0",
    status: "Published",
    tags: ["authority", "content", "brand"],
    summary: "Converts a real project into a teachable, anonymised case narrative.",
    purpose: "Publish proof of competence without breaching client confidentiality.",
    whyItMatters: "Work product builds trust faster than opinion.",
    whenToUse: "Use after finishing any project with a clear before and after.",
    steps: [
      "Summarise the project situation, action, and result.",
      "Run the prompt with anonymisation instructions.",
      "Verify no identifying details remain.",
      "Publish with the process, not just the outcome.",
    ],
    aiPrompt:
      "Turn this project summary into an anonymised case narrative with situation, decision, action, result, and a teachable principle. Remove all identifying details and flag anything that could identify the client. Summary: [paste].",
    example: "A designer published a fully anonymised rebrand teardown and received two inbound leads.",
    mistakes: ["Leaving identifying detail in.", "Publishing results without the reasoning."],
    related: ["FW-008", "FW-009", "TP-004"],
    createdAt: "2026-04-04",
    updatedAt: "2026-06-25",
  },
  {
    id: "PR-005",
    title: "Pricing Review Prompt",
    subtitle: "Test whether your price still fits",
    type: "Prompt",
    category: "Offers",
    version: "1.0",
    status: "Draft",
    tags: ["pricing", "margin", "offers"],
    summary: "Reviews price against delivery cost, positioning, and market band.",
    purpose: "Decide on a price change with reasoning rather than nerves.",
    whyItMatters: "Prices set at launch quietly become unprofitable as scope grows.",
    whenToUse: "Use twice a year, or after any scope change.",
    steps: [
      "Supply price, delivery hours, and hard costs.",
      "Run the prompt for a margin and positioning read.",
      "Model three price points with their trade-offs.",
      "Decide and communicate the change with notice.",
    ],
    aiPrompt:
      "Analyse this offer's pricing: compute effective hourly margin, assess positioning against the stated market band, and model three price points with expected trade-offs. Price: [amount]. Delivery hours: [number]. Hard costs: [amount]. Market band: [describe].",
    example: "A retainer priced two years earlier was found to be running at half its intended margin.",
    mistakes: ["Excluding admin time from delivery hours.", "Raising prices without notice."],
    related: ["FW-006", "WS-003", "PR-001"],
    createdAt: "2026-04-16",
    updatedAt: "2026-07-18",
  },
  {
    id: "PR-006",
    title: "Customer Research Prompt",
    subtitle: "Turn conversations into product decisions",
    type: "Prompt",
    category: "Research",
    version: "1.0",
    status: "In Review",
    tags: ["research", "interviews", "product"],
    summary: "Synthesises interview notes into themes, verbatim language, and prioritised decisions.",
    purpose: "Extract decisions from research instead of collecting quotes.",
    whyItMatters: "Unsynthesised research quietly becomes an unread document.",
    whenToUse: "Use after five or more customer conversations.",
    steps: [
      "Paste anonymised interview notes.",
      "Generate themes with supporting verbatim language.",
      "Rank themes by frequency and intensity.",
      "Convert the top three into product or messaging decisions.",
    ],
    aiPrompt:
      "Synthesise these interview notes into themes with supporting verbatim quotes, rank by frequency and emotional intensity, and convert the top three into concrete product or messaging decisions. Notes: [paste].",
    example: "Twelve interviews produced three themes and one clear packaging change.",
    mistakes: ["Summarising instead of quoting.", "Acting on a single loud interview."],
    related: ["FW-002", "WS-003", "PR-002"],
    createdAt: "2026-05-02",
    updatedAt: "2026-07-29",
  },

  // Diagrams
  {
    id: "DG-001",
    title: "AI Adoption Journey Map",
    subtitle: "From first experiment to embedded system",
    type: "Diagram",
    category: "Strategy",
    version: "1.0",
    status: "Published",
    tags: ["diagram", "adoption", "roadmap"],
    summary: "A visual map of the four stages businesses pass through when adopting AI.",
    purpose: "Show teams where they are and what the next stage requires.",
    whyItMatters: "Shared visual language shortens strategy conversations.",
    whenToUse: "Use in planning sessions and team onboarding.",
    steps: [
      "Mark your current stage on the map.",
      "Identify the exit criteria for that stage.",
      "Assign owners to each criterion.",
      "Review the map quarterly.",
    ],
    aiPrompt:
      "Given the description of our AI usage, place us on a four-stage adoption map, justify the placement, and list the exit criteria for reaching the next stage. Description: [paste].",
    example: "A ten-person team realised it was still at 'individual experiments' and standardised prompts.",
    mistakes: ["Self-assessing generously.", "Using the map without exit criteria."],
    related: ["FW-001", "WS-001", "DG-002"],
    createdAt: "2026-02-26",
    updatedAt: "2026-06-18",
  },
  {
    id: "DG-002",
    title: "Business Systems Blueprint",
    subtitle: "Every core system on one page",
    type: "Diagram",
    category: "Systems",
    version: "1.0",
    status: "Published",
    tags: ["diagram", "systems", "operations"],
    summary: "A one-page architecture of marketing, sales, delivery, and admin systems with owners.",
    purpose: "Reveal which systems are documented, automated, or entirely in someone's head.",
    whyItMatters: "Undocumented systems are the single largest source of key-person risk.",
    whenToUse: "Use before delegation, hiring, or automation work.",
    steps: [
      "Draw the four system groups.",
      "Colour each process by documentation status.",
      "Mark the owner of every process.",
      "Attack the undocumented processes with the highest volume first.",
    ],
    aiPrompt:
      "From the process list below, produce a system blueprint grouped into marketing, sales, delivery, and admin, marking documentation status and key-person risk. Processes: [paste].",
    example: "An agency found five undocumented processes owned entirely by the founder.",
    mistakes: ["Mapping tools instead of processes.", "Leaving owners blank."],
    related: ["FW-003", "WS-004", "TP-001"],
    createdAt: "2026-03-08",
    updatedAt: "2026-07-09",
  },
  {
    id: "DG-003",
    title: "Momentum Loop Diagram",
    subtitle: "The weekly cadence, visualised",
    type: "Diagram",
    category: "Operations",
    version: "1.0",
    status: "Draft",
    tags: ["diagram", "cadence", "weekly"],
    summary: "A printable loop graphic showing the five weekly stages and their checkpoints.",
    purpose: "Keep the operating rhythm visible where the work happens.",
    whyItMatters: "Visible cadence survives busy weeks better than a calendar reminder.",
    whenToUse: "Print for the wall or pin in your team workspace.",
    steps: [
      "Print or pin the loop.",
      "Write this week's three outcomes on it.",
      "Mark stage completion daily.",
      "Photograph and archive at week's end.",
    ],
    aiPrompt:
      "Describe how to run each stage of a weekly plan-execute-measure-improve-repeat loop for my situation, with a checkpoint question per stage. Situation: [describe].",
    example: "A studio pinned the loop above the desk and completion rates improved within a month.",
    mistakes: ["Filing it instead of displaying it.", "Skipping the measure stage."],
    related: ["FW-007", "WS-006", "TP-002"],
    createdAt: "2026-04-11",
    updatedAt: "2026-07-21",
  },
  {
    id: "DG-004",
    title: "Decision Matrix Grid",
    subtitle: "Impact against effort, at a glance",
    type: "Diagram",
    category: "Strategy",
    version: "1.0",
    status: "In Review",
    tags: ["diagram", "prioritisation", "decisions"],
    summary: "A plotting grid for placing competing options by impact and effort.",
    purpose: "Make prioritisation visible and discussable in a group.",
    whyItMatters: "A plotted grid ends debates that a spreadsheet prolongs.",
    whenToUse: "Use in planning workshops with three or more options.",
    steps: [
      "Write each option on a sticky note.",
      "Plot by impact and effort.",
      "Discuss only the high-impact, low-effort quadrant.",
      "Park everything else formally.",
    ],
    aiPrompt:
      "Plot these options on an impact-versus-effort grid, describing the quadrant for each and recommending which to run this quarter. Options: [list].",
    example: "A team plotted nine ideas and shipped the two in the top-left quadrant.",
    mistakes: ["Plotting everything as high impact.", "Debating the low-impact quadrant."],
    related: ["FW-010", "WS-002", "FW-005"],
    createdAt: "2026-05-06",
    updatedAt: "2026-07-31",
  },

  // Templates
  {
    id: "TP-001",
    title: "Client Onboarding Template",
    subtitle: "A consistent first two weeks",
    type: "Template",
    category: "Delivery",
    version: "1.0",
    status: "Published",
    tags: ["template", "onboarding", "delivery"],
    summary: "A complete onboarding sequence with emails, checklist, and kickoff agenda.",
    purpose: "Make every client's first two weeks identical and reassuring.",
    whyItMatters: "Onboarding sets the tone for the entire engagement and is easy to standardise.",
    whenToUse: "Use the moment a proposal is accepted.",
    steps: [
      "Send the welcome email and intake form.",
      "Run the kickoff using the supplied agenda.",
      "Confirm scope, owners, and dates in writing.",
      "Schedule the two-week check-in before you finish the call.",
    ],
    aiPrompt:
      "Adapt this onboarding sequence to my service, tone, and timeline, and flag any missing step for my delivery model. Service: [describe]. Tone: [describe]. Timeline: [describe].",
    example: "A consultancy cut onboarding admin from three hours to forty minutes per client.",
    mistakes: ["Verbal scope confirmation.", "Booking the check-in later."],
    related: ["WS-004", "DG-002", "FW-003"],
    createdAt: "2026-03-14",
    updatedAt: "2026-06-30",
  },
  {
    id: "TP-002",
    title: "Weekly Business Review Template",
    subtitle: "A twenty-minute standing review",
    type: "Template",
    category: "Operations",
    version: "1.1",
    status: "Published",
    tags: ["template", "review", "weekly"],
    summary: "A fixed agenda covering shipped work, numbers, blockers, and one improvement.",
    purpose: "Keep weekly reviews short, honest, and decision-producing.",
    whyItMatters: "Reviews without a fixed agenda drift into status updates.",
    whenToUse: "Use every week, solo or with a small team.",
    steps: [
      "Record what shipped against what was planned.",
      "Review the three numbers that matter.",
      "Name blockers and their owners.",
      "Commit to one process improvement.",
    ],
    aiPrompt:
      "Summarise my weekly review notes into shipped work, key numbers, blockers with owners, and one recommended process improvement. Notes: [paste].",
    example: "A founder replaced a 60-minute meeting with a 20-minute structured review.",
    mistakes: ["Reviewing more than three numbers.", "Ending without a decision."],
    related: ["FW-007", "WS-006", "DG-003"],
    createdAt: "2026-03-26",
    updatedAt: "2026-07-24",
  },
  {
    id: "TP-003",
    title: "Sales Page Template",
    subtitle: "OFFER Blueprint in page form",
    type: "Template",
    category: "Marketing",
    version: "1.0",
    status: "Published",
    tags: ["template", "sales", "copy"],
    summary: "A section-by-section page structure with guidance notes for each block.",
    purpose: "Produce a complete sales page without staring at a blank document.",
    whyItMatters: "Structure removes the hardest part of writing a page: the order.",
    whenToUse: "Use when launching or rewriting any offer page.",
    steps: [
      "Complete the Offer Clarity Worksheet first.",
      "Fill each section using its guidance note.",
      "Cut every claim you cannot evidence.",
      "Read the page aloud before publishing.",
    ],
    aiPrompt:
      "Draft each section of this sales page structure using my offer details, keeping one call to action and flagging unproven claims. Offer details: [paste]. Audience: [describe].",
    example: "A coach drafted a full page in ninety minutes using the section notes.",
    mistakes: ["Multiple calls to action.", "Writing the hero section first."],
    related: ["FW-006", "WS-003", "PR-002"],
    createdAt: "2026-04-06",
    updatedAt: "2026-07-16",
  },
  {
    id: "TP-004",
    title: "Content Calendar Template",
    subtitle: "A month of publishing, planned",
    type: "Template",
    category: "Marketing",
    version: "1.0",
    status: "In Review",
    tags: ["template", "content", "calendar"],
    summary: "A monthly grid mapping cornerstone pieces to repurposed assets and channels.",
    purpose: "See a whole month of publishing in one view before it begins.",
    whyItMatters: "Planning monthly turns publishing from a daily decision into execution.",
    whenToUse: "Use in the last week of each month for the month ahead.",
    steps: [
      "Add four cornerstone pieces to the grid.",
      "Map five repurposed assets to each.",
      "Assign channels and dates.",
      "Leave one slot per week open for timely content.",
    ],
    aiPrompt:
      "Build a monthly content calendar from these four cornerstone topics, mapping five repurposed assets each across my channels with dates. Topics: [list]. Channels: [list]. Publishing days: [list].",
    example: "A solo creator planned a full month in one sitting and stopped daily ideation.",
    mistakes: ["Filling every slot.", "Planning without a repurposing plan."],
    related: ["FW-009", "PR-003", "PR-004"],
    createdAt: "2026-05-12",
    updatedAt: "2026-08-01",
  },
];

export function getAsset(id: string): Asset | undefined {
  return assets.find((a) => a.id.toLowerCase() === id.toLowerCase());
}

export const assetCounts = {
  Framework: assets.filter((a) => a.type === "Framework").length,
  Worksheet: assets.filter((a) => a.type === "Worksheet").length,
  Prompt: assets.filter((a) => a.type === "Prompt").length,
  Diagram: assets.filter((a) => a.type === "Diagram").length,
  Template: assets.filter((a) => a.type === "Template").length,
};