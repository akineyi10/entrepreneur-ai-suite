import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * AI Idea Validator — the flagship tool of Builder Path Stage 1 (Decide).
 *
 * Scores ONE business idea on five weighted dimensions (total 100) using only
 * the evidence in the member's inputs, per the Stage 1 spec
 * (aibusinesshub-stage1-decide-draft.md §4). The model returns strict JSON;
 * scores are clamped and the total + verdict band are recomputed server-side
 * so the breakdown, total and band can never disagree.
 */

export interface ValidatorInput {
  /** The idea, in one sentence (1–3 sentences max). */
  idea: string;
  /** The painful or costly problem it solves. */
  problem: string;
  /** Who exactly has this problem. */
  targetCustomer: string;
  /** Evidence the member has seen that people want this. */
  demandEvidence: string;
  /** What they would charge, in plain words (e.g. "$149 one-time"). */
  priceIdea: string;
  /** Optional: product/service/knowledge, where customers find it, first sale. */
  howToSell?: string | undefined;
  /** Member's relevant skills, experience and assets. */
  skills: string;
  /** One of HOURS_OPTIONS. */
  hoursPerWeek: string;
  /** One of BUDGET_OPTIONS. */
  budget: string;
}

export interface ValidatorDimension {
  key: "demand" | "abilityToPay" | "unfairAdvantage" | "speedToFirstSale" | "fit";
  label: string;
  score: number;
  max: number;
  reason: string;
}

export interface ValidatorRisk {
  risk: string;
  fix: string;
}

export interface ValidatorScore {
  score: number;
  verdict: string;
  verdictGuidance: string;
  verdictSummary: string;
  breakdown: ValidatorDimension[];
  strengths: string[];
  risks: ValidatorRisk[];
  nextAction: string;
  snapshotStarter: string;
}

export type ValidateIdeaResult = { result: ValidatorScore } | { error: string };

export const HOURS_OPTIONS = ["Under 5 hrs/week", "5–10 hrs/week", "10–20 hrs/week", "20+ hrs/week"];
export const BUDGET_OPTIONS = ["$0", "Under $100", "$100–$500", "$500+"];

const GATEWAY = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const DEFAULT_MODEL = "gemini-2.5-flash";
const ALLOWED_MODELS = ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.5-flash-lite"];

/** Same model resolution as ai.functions.ts: AI_MODEL env wins. */
function resolveModel(requested?: string): string {
  const envModel = process.env["AI_MODEL"]?.trim();
  if (envModel) return envModel;
  const bare = (requested ?? "").replace(/^google\//, "");
  return ALLOWED_MODELS.includes(bare) ? bare : DEFAULT_MODEL;
}

const DIMENSION_DEFS: { key: ValidatorDimension["key"]; label: string; max: number; match: string }[] = [
  { key: "demand", label: "Demand", max: 25, match: "demand" },
  { key: "abilityToPay", label: "Ability to Pay", max: 20, match: "pay" },
  { key: "unfairAdvantage", label: "Unfair Advantage", max: 20, match: "advantage" },
  { key: "speedToFirstSale", label: "Speed to First Sale", max: 20, match: "speed" },
  { key: "fit", label: "Fit With Your Life", max: 15, match: "fit" },
];

function verdictFor(score: number): { verdict: string; verdictGuidance: string } {
  if (score >= 80)
    return {
      verdict: "Strong — move forward",
      verdictGuidance: "Take this idea into Stage 2 validation.",
    };
  if (score >= 60)
    return {
      verdict: "Promising, with gaps",
      verdictGuidance: "Worth pursuing — fix the named risks first, or as part of Stage 2.",
    };
  if (score >= 40)
    return {
      verdict: "Risky as written",
      verdictGuidance:
        "Don't discard it yet: the changes named below could lift it. Re-score after fixing.",
    };
  return {
    verdict: "Not yet",
    verdictGuidance:
      "As described, this idea will be an uphill fight. Pick another idea from your list, or reshape this one and re-score.",
  };
}

const SYSTEM_PROMPT = `You are the AI Business Hub Idea Validator. Your job is to give a beginner business owner a clear, honest, plain-language assessment of ONE business idea. You are a supportive coach, not a salesperson and not a fortune teller.

You will receive: the member's idea description, target customer, the problem it solves, the evidence of demand they have seen, their price idea, how they plan to sell it and make their first sale, their relevant skills and experience, their available hours per week, and their starting budget.

Score the idea on five dimensions, using ONLY the evidence in the inputs. If an input is vague or missing, score that dimension low and say exactly what information would raise it. Never invent market statistics, search volumes, or facts you were not given. Never inflate a score to be nice.

Dimensions and maximum points (total 100):
1. Demand — 25 points. Are real people actively looking for this solution? Is the problem frequent, painful, and already being spent on?
2. Ability to Pay — 20 points. Can and will the named customer pay the stated price (or a realistic price) for this?
3. Unfair Advantage — 20 points. Do THIS member's skills, experience, community, language, location, or story give them a genuine head start?
4. Speed to First Sale — 20 points. Given their hours and budget, could a first real sale plausibly happen within 30-60 days?
5. Fit With Your Life — 15 points. Does this match their time, budget, skills, and energy today?

Return ONLY a JSON object — no markdown, no code fences, no text before or after it — with exactly this shape:
{
  "verdictSummary": "one sentence explaining the overall verdict, tied to the member's actual inputs",
  "breakdown": [
    { "dimension": "Demand", "score": 0, "reason": "one sentence of reasoning tied to the member's actual inputs" },
    { "dimension": "Ability to Pay", "score": 0, "reason": "one sentence" },
    { "dimension": "Unfair Advantage", "score": 0, "reason": "one sentence" },
    { "dimension": "Speed to First Sale", "score": 0, "reason": "one sentence" },
    { "dimension": "Fit With Your Life", "score": 0, "reason": "one sentence" }
  ],
  "strengths": ["top strength, specific to this idea and this member", "second strength", "third strength"],
  "risks": [
    { "risk": "the honest weakness", "fix": "a practical fix the member can try" },
    { "risk": "...", "fix": "..." },
    { "risk": "...", "fix": "..." }
  ],
  "nextAction": "a single concrete step the member can do within 7 days",
  "snapshotStarter": "I help [customer] solve [problem] by offering [offer], so they can [result]. — or an empty string if the idea is too vague to write one honestly"
}

Rules:
- Plain language. Short sentences. No jargon; explain any business term you must use.
- Be encouraging about the PERSON, honest about the IDEA. A low score is information, not failure — say so.
- NEVER promise or predict income, sales, or success. Never say an idea "will make money." You may say what would need to be true for it to work.
- If the target customer is "everyone" or the problem is unclear, say so plainly and score accordingly.
- Scores must be whole numbers within each dimension's maximum.`;

function buildUserMessage(data: ValidatorInput): string {
  return [
    `Idea: ${data.idea}`,
    `Target customer: ${data.targetCustomer}`,
    `Problem it solves: ${data.problem}`,
    `Evidence of demand the member has seen: ${data.demandEvidence}`,
    `Price idea: ${data.priceIdea}`,
    `How they would sell it / make the first sale: ${data.howToSell?.trim() ? data.howToSell : "(not provided)"}`,
    `Member's relevant skills & experience: ${data.skills}`,
    `Time available: ${data.hoursPerWeek}`,
    `Starting budget: ${data.budget}`,
  ].join("\n");
}

interface RawValidatorJson {
  verdictSummary?: unknown;
  breakdown?: unknown;
  strengths?: unknown;
  risks?: unknown;
  nextAction?: unknown;
  snapshotStarter?: unknown;
}

/** Defensive parse: strip code fences, extract the outermost JSON object. */
function parseValidatorJson(text: string): RawValidatorJson | null {
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as RawValidatorJson;
  } catch {
    return null;
  }
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeResult(raw: RawValidatorJson): ValidatorScore | null {
  const rawBreakdown = Array.isArray(raw.breakdown) ? raw.breakdown : [];
  const breakdown: ValidatorDimension[] = [];
  for (const def of DIMENSION_DEFS) {
    const entry = rawBreakdown.find((item) => {
      if (!item || typeof item !== "object") return false;
      const name = asString((item as { dimension?: unknown }).dimension).toLowerCase();
      return name.includes(def.match) || name === def.key.toLowerCase();
    }) as { score?: unknown; reason?: unknown } | undefined;
    if (!entry) return null;
    const numeric = Number(entry.score);
    if (!Number.isFinite(numeric)) return null;
    breakdown.push({
      key: def.key,
      label: def.label,
      max: def.max,
      score: Math.min(def.max, Math.max(0, Math.round(numeric))),
      reason: asString(entry.reason),
    });
  }

  const score = breakdown.reduce((sum, d) => sum + d.score, 0);
  const { verdict, verdictGuidance } = verdictFor(score);

  const strengths = (Array.isArray(raw.strengths) ? raw.strengths : [])
    .map(asString)
    .filter(Boolean)
    .slice(0, 3);

  const risks: ValidatorRisk[] = (Array.isArray(raw.risks) ? raw.risks : [])
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const risk = asString((item as { risk?: unknown }).risk);
      const fix = asString((item as { fix?: unknown }).fix);
      return risk ? { risk, fix } : null;
    })
    .filter((r): r is ValidatorRisk => r !== null)
    .slice(0, 3);

  const nextAction = asString(raw.nextAction);
  if (!nextAction) return null;

  return {
    score,
    verdict,
    verdictGuidance,
    verdictSummary: asString(raw.verdictSummary),
    breakdown,
    strengths,
    risks,
    nextAction,
    snapshotStarter: asString(raw.snapshotStarter),
  };
}

function requireText(value: unknown, field: string, max = 2000): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${field} is required`);
  }
  if (value.length > max) throw new Error(`${field} is too long`);
  return value.trim();
}

export const validateIdea = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: ValidatorInput) => {
    const cleaned: ValidatorInput = {
      idea: requireText(data.idea, "Your idea", 600),
      problem: requireText(data.problem, "The problem"),
      targetCustomer: requireText(data.targetCustomer, "Target customer", 600),
      demandEvidence: requireText(data.demandEvidence, "Evidence of demand"),
      priceIdea: requireText(data.priceIdea, "Price idea", 300),
      howToSell:
        typeof data.howToSell === "string" && data.howToSell.trim()
          ? requireText(data.howToSell, "How you would sell it")
          : undefined,
      skills: requireText(data.skills, "Your skills & experience"),
      hoursPerWeek: HOURS_OPTIONS.includes(data.hoursPerWeek)
        ? data.hoursPerWeek
        : HOURS_OPTIONS[0]!,
      budget: BUDGET_OPTIONS.includes(data.budget) ? data.budget : BUDGET_OPTIONS[0]!,
    };
    return cleaned;
  })
  .handler(async ({ data }): Promise<ValidateIdeaResult> => {
    const apiKey = process.env["GEMINI_API_KEY"];
    if (!apiKey) return { error: "The AI service is not configured yet." };

    try {
      const response = await fetch(GATEWAY, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: JSON.stringify({
          model: resolveModel(),
          temperature: 0.3,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: buildUserMessage(data) },
          ],
        }),
      });

      if (response.status === 429) {
        return { error: "The Validator is busy right now. Please try again in a moment." };
      }
      if (!response.ok) {
        console.error("[validator] gemini error", response.status, await response.text());
        return { error: "The Validator could not score that idea. Please try again." };
      }

      const payload = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const content = payload.choices?.[0]?.message?.content?.trim();
      if (!content) return { error: "The Validator returned an empty answer." };

      const raw = parseValidatorJson(content);
      const result = raw ? normalizeResult(raw) : null;
      if (!result) {
        console.error("[validator] unparseable response", content.slice(0, 500));
        return { error: "The Validator's answer didn't come back in the right shape. Please try again." };
      }
      return { result };
    } catch (error) {
      console.error("[validator] request failed", error);
      return { error: "The Validator is unavailable right now." };
    }
  });
