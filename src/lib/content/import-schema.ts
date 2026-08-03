import { ASSET_STATUSES, ASSET_TYPES, type AssetStatus, type AssetType } from "@/data/assets";

/** Entities the import manager understands. */
export const IMPORT_ENTITIES = [
  "Frameworks",
  "Worksheets",
  "Prompts",
  "Templates",
  "Diagrams",
  "Business Systems",
  "Products",
] as const;

export type ImportEntity = (typeof IMPORT_ENTITIES)[number];

/** Only assets have an admin write policy today; the rest validate as a dry run. */
export const LIVE_IMPORT_ENTITIES: ImportEntity[] = [
  "Frameworks",
  "Worksheets",
  "Prompts",
  "Templates",
  "Diagrams",
];

const ENTITY_TYPE: Partial<Record<ImportEntity, AssetType>> = {
  Frameworks: "Framework",
  Worksheets: "Worksheet",
  Prompts: "Prompt",
  Templates: "Template",
  Diagrams: "Diagram",
};

export interface AssetImportRow {
  id: string;
  title: string;
  subtitle: string;
  type: AssetType;
  category: string;
  version: string;
  status: AssetStatus;
  tags: string[];
  summary: string;
  purpose: string;
  why_it_matters: string;
  when_to_use: string;
  steps: string[];
  ai_prompt: string;
  example: string;
  mistakes: string[];
  related: string[];
}

export interface ValidatedRow {
  index: number;
  id: string;
  title: string;
  status: AssetStatus | string;
  errors: string[];
  warnings: string[];
  row: AssetImportRow | null;
}

export interface ValidationReport {
  rows: ValidatedRow[];
  validCount: number;
  errorCount: number;
  warningCount: number;
  parseError: string | null;
}

const ID_PATTERN = /^[A-Z]{2}-\d{3}$/;

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === "string")
    return value
      .split(/[,\n]/)
      .map((v) => v.trim())
      .filter(Boolean);
  return [];
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : value == null ? "" : String(value);
}

/** Example payload shown in the import manager. */
export function sampleImportPayload(entity: ImportEntity): string {
  const type = ENTITY_TYPE[entity] ?? "Framework";
  const prefix =
    type === "Worksheet"
      ? "WS"
      : type === "Prompt"
        ? "PR"
        : type === "Diagram"
          ? "DG"
          : type === "Template"
            ? "TP"
            : "FW";
  return JSON.stringify(
    [
      {
        id: `${prefix}-101`,
        title: `New ${type} title`,
        subtitle: `${type} · Strategy`,
        type,
        category: "Strategy",
        version: "1.0",
        status: "Draft",
        tags: ["strategy", "launch"],
        summary: "One sentence describing what this asset does for the member.",
        purpose: "What the member should use it for.",
        why_it_matters: "Why this matters to a business owner.",
        when_to_use: "The moment this asset is the right tool.",
        steps: ["Step one", "Step two", "Step three"],
        ai_prompt: "You are a senior advisor. Context: [...]. Objective: [...].",
        example: "A short worked example.",
        mistakes: ["A common mistake"],
        related: ["FW-001"],
      },
    ],
    null,
    2,
  );
}

/** Parses and validates a pasted JSON payload for a bulk import. */
export function validateImport(raw: string, entity: ImportEntity): ValidationReport {
  const empty: ValidationReport = {
    rows: [],
    validCount: 0,
    errorCount: 0,
    warningCount: 0,
    parseError: null,
  };
  if (!raw.trim()) return empty;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    return { ...empty, parseError: (e as Error).message };
  }
  if (!Array.isArray(parsed)) {
    return { ...empty, parseError: "The payload must be a JSON array of records." };
  }

  const expectedType = ENTITY_TYPE[entity];
  const seen = new Set<string>();

  const rows: ValidatedRow[] = parsed.map((item, index) => {
    const errors: string[] = [];
    const warnings: string[] = [];
    const record = (item ?? {}) as Record<string, unknown>;

    const id = str(record["id"]).toUpperCase();
    const title = str(record["title"]);
    const type = str(record["type"]) as AssetType;
    const status = (str(record["status"]) || "Draft") as AssetStatus;
    const category = str(record["category"]);
    const summary = str(record["summary"]);

    if (!id) errors.push("Missing id");
    else if (!ID_PATTERN.test(id)) errors.push("id must look like FW-011");
    else if (seen.has(id)) errors.push("Duplicate id in this payload");
    seen.add(id);

    if (!title) errors.push("Missing title");
    if (!category) errors.push("Missing category");
    if (!summary) errors.push("Missing summary");
    if (!ASSET_TYPES.includes(type)) errors.push(`type must be one of ${ASSET_TYPES.join(", ")}`);
    else if (expectedType && type !== expectedType)
      errors.push(`Expected type ${expectedType} for ${entity}`);
    if (!ASSET_STATUSES.includes(status))
      errors.push(`status must be one of ${ASSET_STATUSES.join(", ")}`);

    const steps = asStringArray(record["steps"]);
    const tags = asStringArray(record["tags"]);
    const related = asStringArray(record["related"]);
    const mistakes = asStringArray(record["mistakes"]);
    const aiPrompt = str(record["ai_prompt"] ?? record["aiPrompt"]);

    if (steps.length === 0) warnings.push("No steps — members see an empty instructions block");
    if (tags.length === 0) warnings.push("No tags — harder to find in search");
    if (related.length === 0) warnings.push("No Knowledge Graph links");
    if (!aiPrompt) warnings.push("No AI companion prompt");

    const ok = errors.length === 0;
    return {
      index,
      id: id || `row ${index + 1}`,
      title: title || "—",
      status,
      errors,
      warnings,
      row: ok
        ? {
            id,
            title,
            subtitle: str(record["subtitle"]) || `${type} · ${category}`,
            type,
            category,
            version: str(record["version"]) || "1.0",
            status,
            tags,
            summary,
            purpose: str(record["purpose"] ?? record["summary"]),
            why_it_matters: str(record["why_it_matters"] ?? record["whyItMatters"]),
            when_to_use: str(record["when_to_use"] ?? record["whenToUse"]),
            steps,
            ai_prompt: aiPrompt,
            example: str(record["example"]),
            mistakes,
            related,
          }
        : null,
    };
  });

  return {
    rows,
    validCount: rows.filter((r) => r.errors.length === 0).length,
    errorCount: rows.reduce((n, r) => n + r.errors.length, 0),
    warningCount: rows.reduce((n, r) => n + r.warnings.length, 0),
    parseError: null,
  };
}
