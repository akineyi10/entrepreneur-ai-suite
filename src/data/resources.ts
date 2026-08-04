/**
 * SEO content hub data. Articles are authored content (not member assets), so
 * they live in the app bundle and render statically for crawlers.
 */

export type ResourceKind = "Blog" | "Guide" | "Framework" | "Prompt";

export interface ResourceArticle {
  slug: string;
  kind: ResourceKind;
  category: string;
  title: string;
  excerpt: string;
  author: string;
  authorRole: string;
  publishedOn: string;
  readMinutes: number;
  keywords: string[];
  /** Related in-app asset ids, surfaced as "use this inside the Vault". */
  assetIds: string[];
  sections: { heading: string; body: string[]; list?: string[] }[];
  cta: { label: string; to: string; description: string };
}

export const resourceKinds: ResourceKind[] = ["Blog", "Guide", "Framework", "Prompt"];

export const resourceArticles: ResourceArticle[] = [
  {
    slug: "ai-business-systems-guide",
    kind: "Guide",
    category: "Strategy",
    title: "How to build an AI business system that actually runs without you",
    excerpt:
      "A practical, step-by-step guide to turning scattered AI experiments into a repeatable operating system for your business.",
    author: "AI Business Hub Editorial",
    authorRole: "Systems team",
    publishedOn: "2026-01-14",
    readMinutes: 9,
    keywords: ["ai business system", "business automation", "ai operating system"],
    assetIds: ["FW-001", "WS-001", "FW-003"],
    sections: [
      {
        heading: "Why AI tools alone never compound",
        body: [
          "Most entrepreneurs adopt AI the same way: a chat window, a few clever prompts, and a burst of output that never becomes a repeatable process. The tool changes; the business does not.",
          "A system is different. It names the outcome, fixes the inputs, defines the steps, and stores the prompt so the next run is faster than the last.",
        ],
      },
      {
        heading: "The four layers of a working AI system",
        body: ["Every durable system in the Hub is assembled from the same four layers."],
        list: [
          "Outcome — the measurable result the system produces.",
          "Inputs — the context, data, and constraints you supply each run.",
          "Steps — the fixed sequence a human or AI follows.",
          "Artifacts — the framework, worksheet, or template the run produces.",
        ],
      },
      {
        heading: "Start with one workflow, not ten",
        body: [
          "Pick the workflow you repeat weekly and that costs you the most attention. Document it once by hand, then translate each step into a prompt with explicit inputs.",
          "Run it three times before you automate anything. Systems that survive three manual runs are the ones worth wiring together.",
        ],
      },
    ],
    cta: {
      label: "Explore Business Systems",
      to: "/business-systems",
      description: "Three guided systems: start a business, grow revenue, and automate operations.",
    },
  },
  {
    slug: "aim-framework-explained",
    kind: "Framework",
    category: "Strategy",
    title: "The A.I.M. Framework™: assess, implement, measure",
    excerpt:
      "A breakdown of the framework behind every AI Business Hub system — and how to apply it to your next initiative in an afternoon.",
    author: "AI Business Hub Editorial",
    authorRole: "Frameworks team",
    publishedOn: "2026-01-21",
    readMinutes: 7,
    keywords: ["aim framework", "ai strategy framework", "business framework"],
    assetIds: ["FW-001", "FW-010", "WS-002"],
    sections: [
      {
        heading: "Assess",
        body: [
          "Before adding AI to a workflow, score the workflow: frequency, time cost, error cost, and how well the output can be judged. Anything low-frequency and hard to judge is a poor first candidate.",
        ],
      },
      {
        heading: "Implement",
        body: [
          "Implementation means one owner, one prompt, one artifact. If two people run the workflow differently, you have two systems and neither improves.",
        ],
      },
      {
        heading: "Measure",
        body: [
          "Measure the thing you claimed to fix. Hours saved, cycle time, conversion — pick one number and review it weekly inside your workspace.",
        ],
      },
    ],
    cta: {
      label: "Open the A.I.M. Framework™",
      to: "/vault",
      description: "The full framework, steps, and AI companion prompt live in the Master Asset Vault.",
    },
  },
  {
    slug: "prompt-plus-method",
    kind: "Prompt",
    category: "AI Prompting",
    title: "PROMPT+ : the prompt structure we use for every business task",
    excerpt:
      "Persona, result, objective, material, parameters, and tone — the six-part structure that makes AI output usable on the first pass.",
    author: "AI Business Hub Editorial",
    authorRole: "AI team",
    publishedOn: "2026-02-02",
    readMinutes: 6,
    keywords: ["prompt engineering", "ai prompt template", "prompt framework"],
    assetIds: ["FW-004"],
    sections: [
      {
        heading: "The six parts",
        body: ["Every prompt in the Hub library is written against this structure."],
        list: [
          "Persona — who the model is acting as.",
          "Result — the artifact you want back, in a named format.",
          "Objective — the business outcome behind the request.",
          "Material — the real context, numbers, and constraints.",
          "Parameters — length, structure, exclusions.",
          "Tone — voice and reading level.",
        ],
      },
      {
        heading: "Why it beats clever one-liners",
        body: [
          "Clever prompts win once. Structured prompts win repeatedly, because each part is a slot you can update without rewriting the whole thing.",
        ],
      },
    ],
    cta: {
      label: "Try the Prompt Builder",
      to: "/prompt-builder",
      description: "Build a PROMPT+ prompt step by step inside your workspace.",
    },
  },
  {
    slug: "launch-offer-in-30-days",
    kind: "Blog",
    category: "Launch",
    title: "Launch a paid offer in 30 days with AI as your operations team",
    excerpt:
      "A four-week launch cadence built from the BUILD Framework™, with the exact worksheets and prompts for each week.",
    author: "AI Business Hub Editorial",
    authorRole: "Launch team",
    publishedOn: "2026-02-11",
    readMinutes: 8,
    keywords: ["launch a business", "30 day launch plan", "ai launch checklist"],
    assetIds: ["FW-002", "WS-003"],
    sections: [
      {
        heading: "Week 1 — clarity",
        body: ["Name the buyer, the problem, and the promise in one sentence each. If any sentence needs a comma, it is not clear yet."],
      },
      {
        heading: "Week 2 — offer",
        body: ["Package the promise: deliverable, price, and proof. Use the Offer Clarity Worksheet to force the tradeoffs."],
      },
      {
        heading: "Week 3 — assets",
        body: ["Sales page, three emails, and five social posts. All six drafts come from one context block, so the message stays identical."],
      },
      {
        heading: "Week 4 — launch",
        body: ["Ship, publish daily, and log objections. Objections become next month's content calendar."],
      },
    ],
    cta: {
      label: "See the Launch Kit",
      to: "/store",
      description: "The AI Business Launch Kit™ bundles every asset used in this cadence.",
    },
  },
  {
    slug: "automate-operations-without-a-team",
    kind: "Guide",
    category: "Automation",
    title: "Automate your operations without hiring a team",
    excerpt:
      "Where automation genuinely pays off for a solo operator, where it quietly costs more than it saves, and how to tell the difference.",
    author: "AI Business Hub Editorial",
    authorRole: "Operations team",
    publishedOn: "2026-02-24",
    readMinutes: 7,
    keywords: ["business automation", "solo founder automation", "ai workflows"],
    assetIds: ["FW-003", "WS-004"],
    sections: [
      {
        heading: "Automate the boring middle",
        body: [
          "The first and last steps of most workflows need judgment. The middle — formatting, summarising, drafting, routing — rarely does. Automate the middle first.",
        ],
      },
      {
        heading: "Document before you automate",
        body: [
          "An undocumented process becomes an unmaintainable automation. Write the steps in the Process Documentation Worksheet, then automate step by step.",
        ],
      },
    ],
    cta: {
      label: "Start the automation system",
      to: "/business-systems",
      description: "A guided path from documented process to running automation.",
    },
  },
  {
    slug: "weekly-business-review-ritual",
    kind: "Blog",
    category: "Growth",
    title: "The 20-minute weekly business review that keeps momentum",
    excerpt:
      "The simple Monday ritual that turns scattered activity into compounding progress — and the numbers worth reviewing.",
    author: "AI Business Hub Editorial",
    authorRole: "Growth team",
    publishedOn: "2026-03-09",
    readMinutes: 5,
    keywords: ["weekly business review", "founder productivity", "business health score"],
    assetIds: ["WS-002", "FW-003"],
    sections: [
      {
        heading: "Three questions, every Monday",
        body: ["Keep the review short enough that you never skip it."],
        list: [
          "What moved the business forward last week?",
          "What did I avoid, and why?",
          "What is the single next step this week?",
        ],
      },
      {
        heading: "Let the workspace do the counting",
        body: [
          "Assets completed, systems started, and goals achieved are already tracked in your workspace. The review is for judgment, not data entry.",
        ],
      },
    ],
    cta: {
      label: "Open your weekly review",
      to: "/weekly-review",
      description: "Your workspace generates the snapshot; you add the judgment.",
    },
  },
];

export const resourceCategories = Array.from(
  new Set(resourceArticles.map((a) => a.category)),
).sort();

export function categorySlug(category: string) {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export function findArticle(slug: string) {
  return resourceArticles.find((a) => a.slug === slug);
}

export function relatedArticles(article: ResourceArticle, limit = 3) {
  return resourceArticles
    .filter((a) => a.slug !== article.slug)
    .map((a) => ({
      article: a,
      score:
        (a.category === article.category ? 2 : 0) +
        (a.kind === article.kind ? 1 : 0) +
        a.assetIds.filter((id) => article.assetIds.includes(id)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.article);
}

export function formatArticleDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}