import { aiComplete } from "@/utils/ai.functions";

/**
 * Provider-neutral AI services for AI Defense.
 *
 * The UI only ever talks to these functions, never to a provider. Every result
 * is explicitly marked as machine-generated and starts life awaiting human
 * review. The prompts forbid inventing organisational facts (past performance,
 * certifications, personnel, contract history).
 */

export const DEFENSE_MODEL = "google/gemini-2.5-flash";

const GUARDRAILS = [
  "You support a defensive security, compliance and government-contracting workspace.",
  "Never invent organisational facts: no past performance, certifications, clearances, personnel, contract history, customer names or metrics.",
  "If information is not present in the supplied text, output the string \"Not stated in source\".",
  "Where you extract a requirement, include the section or page reference exactly as it appears in the source.",
  "Never produce offensive cyber content: no exploits, malware, intrusion steps, credential attacks or targeting.",
  "Respond with a single JSON object and no prose, code fences or commentary.",
].join(" ");

export interface AiResult<T> {
  ok: boolean;
  data: T | null;
  error?: string;
  model: string;
  generatedAt: string;
}

async function runJson<T>(systemPrompt: string, userPrompt: string): Promise<AiResult<T>> {
  const base = {
    model: DEFENSE_MODEL,
    generatedAt: new Date().toISOString(),
  };
  try {
    const result = await aiComplete({
      data: {
        model: DEFENSE_MODEL,
        temperature: 0.2,
        messages: [
          { role: "system", content: `${GUARDRAILS} ${systemPrompt}` },
          { role: "user", content: userPrompt.slice(0, 11_500) },
        ],
      },
    });
    if ("error" in result) return { ...base, ok: false, data: null, error: result.error };
    const text = result.content.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    return { ...base, ok: true, data: JSON.parse(text) as T };
  } catch {
    return {
      ...base,
      ok: false,
      data: null,
      error: "The analysis service could not return a structured result. Try again.",
    };
  }
}

/* ---------------------------------------------------------------- RFP analysis */

export interface RfpRequirement {
  reference: string;
  requirement: string;
  section: string;
  type: string;
  risk: string;
}

export interface RfpAnalysis {
  summary: string;
  requirements: RfpRequirement[];
  deliverables: string[];
  evaluation_factors: string[];
  submission_instructions: string[];
  important_dates: { label: string; date: string }[];
  questions: string[];
  gaps: string[];
  proposal_outline: { section: string; purpose: string }[];
  technical_approach_notes: string[];
  management_approach_notes: string[];
}

export function analyseRfp(documentText: string) {
  return runJson<RfpAnalysis>(
    `Analyse a government solicitation. Return JSON with keys: summary (string),
     requirements (array of {reference, requirement, section, type, risk}),
     deliverables (string[]), evaluation_factors (string[]), submission_instructions (string[]),
     important_dates (array of {label, date}), questions (string[]), gaps (string[]),
     proposal_outline (array of {section, purpose}), technical_approach_notes (string[]),
     management_approach_notes (string[]).
     "risk" is one of Low, Medium, High and reflects the difficulty of complying.
     "gaps" lists ambiguities or capability questions the bidder must resolve — never assert the
     bidder has or lacks a capability.`,
    `Solicitation text:\n\n${documentText}`,
  );
}

/* ------------------------------------------------------------ risk assistance */

export interface RiskSuggestion {
  category: string;
  severity: string;
  likelihood: string;
  impact: string;
  rationale: string;
  mitigations: string[];
  review_cadence: string;
}

export function suggestRiskAssessment(input: {
  systemName: string;
  description: string;
  environment: string;
  sensitivity: string;
}) {
  return runJson<RiskSuggestion>(
    `Propose a draft AI risk assessment. Return JSON with keys: category, severity
     (Critical|High|Medium|Low), likelihood, impact, rationale (string), mitigations (string[]),
     review_cadence (string). Mark uncertainty explicitly in the rationale.`,
    `AI system: ${input.systemName}\nEnvironment: ${input.environment}\nData sensitivity: ${input.sensitivity}\nDescription: ${input.description}`,
  );
}

/* --------------------------------------------------- intelligence summarising */

export interface IntelSummary {
  summary: string;
  severity: string;
  category: string;
  sector_context: string;
  recommended_actions: string[];
}

export function summariseIntel(sourceText: string) {
  return runJson<IntelSummary>(
    `Summarise a defensive threat or policy intelligence item. Return JSON with keys:
     summary, severity (Critical|High|Medium|Low), category, sector_context,
     recommended_actions (string[]). Recommended actions must be defensive only.`,
    sourceText,
  );
}

/* -------------------------------------------------------- compliance gap help */

export interface ComplianceGapSuggestion {
  interpretation: string;
  evidence_expected: string[];
  remediation_steps: string[];
  open_questions: string[];
}

export function suggestComplianceGap(input: {
  framework: string;
  controlRef: string;
  requirement: string;
  currentStatus: string;
}) {
  return runJson<ComplianceGapSuggestion>(
    `Help interpret a compliance control. Return JSON with keys: interpretation,
     evidence_expected (string[]), remediation_steps (string[]), open_questions (string[]).
     Never state that the organisation is or is not compliant.`,
    `Framework: ${input.framework}\nControl: ${input.controlRef}\nRequirement: ${input.requirement}\nRecorded status: ${input.currentStatus}`,
  );
}

/* ------------------------------------------------------- opportunity analysis */

export interface OpportunitySuggestion {
  requirements_summary: string;
  key_dates: string[];
  qualification_questions: string[];
  fit_considerations: string[];
}

export function analyseOpportunity(input: {
  title: string;
  agency: string;
  notes: string;
}) {
  return runJson<OpportunitySuggestion>(
    `Analyse a government opportunity description. Return JSON with keys:
     requirements_summary, key_dates (string[]), qualification_questions (string[]),
     fit_considerations (string[]). Do not assert the organisation's fit — pose it as questions.`,
    `Title: ${input.title}\nAgency: ${input.agency}\nNotes: ${input.notes}`,
  );
}
