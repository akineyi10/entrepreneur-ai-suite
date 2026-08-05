import {
  ASSET_STATUSES,
  ASSET_TYPES,
  type AssetDifficulty,
  type AssetStatus,
  type AssetType,
} from "@/data/assets";
import { ASSET_ID_PATTERN, prefixMatchesType, typeForId } from "@/lib/content/asset-index";
import {
  ENTITY_TEMPLATES,
  IMPORT_ENTITIES,
  LIVE_IMPORT_ENTITIES,
  csvTemplate,
  jsonTemplate,
  slugify,
  type ImportEntity,
} from "@/lib/content/import-templates";

export { IMPORT_ENTITIES, LIVE_IMPORT_ENTITIES, ENTITY_TEMPLATES, slugify };
export type { ImportEntity };

/** Sample payload helpers kept for the Import Center buttons. */
export const sampleImportPayload = jsonTemplate;
export const sampleCsvPayload = csvTemplate;

export interface AssetImportRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  type: AssetType;
  category: string;
  version: string;
  status: AssetStatus;
  tags: string[];
  summary: string;
  description: string;
  purpose: string;
  why_it_matters: string;
  when_to_use: string;
  steps: string[];
  ai_prompt: string;
  example: string;
  mistakes: string[];
  related: string[];
  difficulty: AssetDifficulty;
  estimated_minutes: number;
  featured: boolean;
  download_url: string | null;
  sort_order: number;
  author_label: string;
  reviewer_label: string | null;
  collection_slug: string | null;
  thumbnail_url: string | null;
  hero_image_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  visibility: string;
}

export interface ValidatedRow {
  index: number;
  id: string;
  title: string;
  slug: string;
  status: AssetStatus | string;
  errors: string[];
  warnings: string[];
  /** Related IDs added automatically by the relationship engine. */
  autoLinked: string[];
  row: AssetImportRow | null;
}

export interface ValidationReport {
  rows: ValidatedRow[];
  validCount: number;
  errorCount: number;
  warningCount: number;
  duplicateIds: string[];
  duplicateSlugs: string[];
  parseError: string | null;
  format: "json" | "csv" | null;
}

const DIFFICULTIES: AssetDifficulty[] = ["Beginner", "Intermediate", "Advanced"];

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

function bool(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  return ["true", "yes", "1"].includes(str(value).toLowerCase());
}

function num(value: unknown, fallback: number): number {
  const n = Number(str(value));
  return Number.isFinite(n) && str(value) !== "" ? n : fallback;
}

/** Minimal RFC4180 CSV parser (quotes, escaped quotes, embedded newlines). */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else quoted = false;
      } else field += ch;
      continue;
    }
    if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      row.push(field);
      field = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((c) => c.trim() !== "")) rows.push(row);

  const [header, ...body] = rows;
  if (!header) return [];
  const keys = header.map((h) => h.trim());
  return body.map((cells) => {
    const record: Record<string, string> = {};
    keys.forEach((key, i) => {
      record[key] = (cells[i] ?? "").trim();
    });
    return record;
  });
}

/** Module number embedded in an ID such as `F-014` → 14. */
function moduleNumber(id: string): string | null {
  const match = /^[A-Z]{1,3}-(\d{3})$/.exec(id);
  return match ? (match[1] ?? null) : null;
}

/**
 * Relationship engine: links the module chain
 * Framework → Worksheet → Prompt Pack → Template → Diagram → Course
 * by matching the numeric part of each permanent ID.
 */
export function autoLinkChain(
  rows: ValidatedRow[],
  knownIds: string[] = [],
): void {
  const chain = ["F", "W", "P", "T", "D", "C"];
  const universe = new Set<string>([
    ...knownIds.map((i) => i.toUpperCase()),
    ...rows.map((r) => r.id.toUpperCase()),
  ]);

  for (const entry of rows) {
    if (!entry.row) continue;
    const number = moduleNumber(entry.row.id);
    if (!number) continue;
    const self = entry.row.id;
    const existing = new Set(entry.row.related.map((r) => r.toUpperCase()));
    const added: string[] = [];
    for (const prefix of chain) {
      const candidate = `${prefix}-${number}`;
      if (candidate === self || existing.has(candidate)) continue;
      if (!universe.has(candidate)) continue;
      existing.add(candidate);
      added.push(candidate);
    }
    if (added.length > 0) {
      entry.row.related = [...entry.row.related.map((r) => r.toUpperCase()), ...added];
      entry.autoLinked = added;
      entry.warnings = entry.warnings.filter((w) => w !== "No Knowledge Graph links");
    }
  }
}

export interface ValidateOptions {
  /** IDs already present in the vault, used for relationship validation. */
  knownIds?: string[];
  /** Slugs already present in the vault, used for duplicate slug detection. */
  knownSlugs?: Record<string, string>;
  /** Automatically link the module chain by matching ID numbers. */
  autoLink?: boolean;
}

/** Parses and validates a JSON or CSV payload for a bulk import. */
export function validateImport(
  raw: string,
  entity: ImportEntity,
  options: ValidateOptions = {},
): ValidationReport {
  const { knownIds = [], knownSlugs = {}, autoLink = true } = options;
  const empty: ValidationReport = {
    rows: [],
    validCount: 0,
    errorCount: 0,
    warningCount: 0,
    duplicateIds: [],
    duplicateSlugs: [],
    parseError: null,
    format: null,
  };
  if (!raw.trim()) return empty;

  const trimmed = raw.trim();
  let parsed: unknown;
  let format: "json" | "csv";
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    format = "json";
    try {
      parsed = JSON.parse(trimmed);
    } catch (e) {
      return { ...empty, parseError: (e as Error).message, format };
    }
    if (!Array.isArray(parsed)) {
      return { ...empty, parseError: "The payload must be a JSON array of records.", format };
    }
  } else {
    format = "csv";
    try {
      parsed = parseCsv(trimmed);
    } catch (e) {
      return { ...empty, parseError: `CSV parse failed: ${(e as Error).message}`, format };
    }
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return { ...empty, parseError: "No CSV data rows found below the header.", format };
    }
  }

  const template = ENTITY_TEMPLATES[entity];
  const expectedType = template.assetType;
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  const seenSlugs = new Set<string>();
  const duplicateSlugs = new Set<string>();
  const known = new Set(knownIds.map((i) => i.toUpperCase()));

  const rows: ValidatedRow[] = (parsed as unknown[]).map((item, index) => {
    const errors: string[] = [];
    const warnings: string[] = [];
    const record = (item ?? {}) as Record<string, unknown>;

    const id = str(record["id"]).toUpperCase();
    const title = str(record["title"]);
    const type = (str(record["type"]) || (expectedType ?? "")) as AssetType;
    const status = (str(record["status"]) || "Draft") as AssetStatus;
    const category = str(record["category"]);
    const summary = str(record["summary"]);
    const slug = slugify(str(record["slug"]) || title || id || `row-${index + 1}`);

    if (!id) errors.push("Missing id");
    else if (!ASSET_ID_PATTERN.test(id)) errors.push("id must look like F-011");
    else if (seen.has(id)) {
      errors.push("Duplicate id in this payload");
      duplicates.add(id);
    }
    if (id) seen.add(id);

    if (!slug) errors.push("Could not derive a slug");
    else if (seenSlugs.has(slug)) {
      errors.push(`Duplicate slug "${slug}" in this payload`);
      duplicateSlugs.add(slug);
    } else if (knownSlugs[slug] && knownSlugs[slug] !== id) {
      errors.push(`Slug "${slug}" already belongs to ${knownSlugs[slug]}`);
      duplicateSlugs.add(slug);
    }
    if (slug) seenSlugs.add(slug);

    for (const field of template.required) {
      if (field === "id" || field === "type") continue;
      if (!str(record[field])) errors.push(`Missing ${field.replace(/_/g, " ")}`);
    }

    if (!ASSET_TYPES.includes(type)) errors.push(`type must be one of ${ASSET_TYPES.join(", ")}`);
    else if (expectedType && type !== expectedType)
      errors.push(`Expected type ${expectedType} for ${entity}`);
    if (!ASSET_STATUSES.includes(status))
      errors.push(`status must be one of ${ASSET_STATUSES.join(", ")}`);

    const difficultyRaw = str(record["difficulty"]) as AssetDifficulty;
    const difficulty = DIFFICULTIES.includes(difficultyRaw) ? difficultyRaw : "Beginner";
    if (difficultyRaw && !DIFFICULTIES.includes(difficultyRaw))
      warnings.push("Unknown difficulty — defaulted to Beginner");

    const steps = asStringArray(record["steps"]);
    const tags = asStringArray(record["tags"]);
    const related = asStringArray(record["related"]).map((r) => r.toUpperCase());
    const mistakes = asStringArray(record["mistakes"]);
    const aiPrompt = str(record["ai_prompt"] ?? record["aiPrompt"]);

    if (id && ASSET_ID_PATTERN.test(id) && ASSET_TYPES.includes(type) && !prefixMatchesType(id, type))
      errors.push(`id prefix expects type ${typeForId(id)}`);

    for (const target of related) {
      if (!ASSET_ID_PATTERN.test(target)) errors.push(`Related id "${target}" is not a valid asset ID`);
      else if (known.size > 0 && !known.has(target) && !seen.has(target))
        warnings.push(`Related id ${target} is not in the index yet`);
    }

    if (known.has(id)) warnings.push("Existing record — will be overwritten");
    if (steps.length === 0) warnings.push("No steps — members see an empty instructions block");
    if (tags.length === 0) warnings.push("No tags — harder to find in search");
    if (related.length === 0) warnings.push("No Knowledge Graph links");
    if (!aiPrompt) warnings.push("No AI companion prompt");

    const ok = errors.length === 0;
    return {
      index,
      id: id || `row ${index + 1}`,
      title: title || "—",
      slug,
      status,
      errors,
      warnings,
      autoLinked: [],
      row: ok
        ? {
            id,
            slug,
            title,
            subtitle: str(record["subtitle"]) || `${type} · ${category}`,
            type,
            category,
            version: str(record["version"]) || "1.0",
            status,
            tags,
            summary,
            description: str(record["description"] ?? record["full_description"]) || summary,
            purpose: str(record["purpose"] ?? record["summary"]),
            why_it_matters: str(record["why_it_matters"] ?? record["whyItMatters"]),
            when_to_use: str(record["when_to_use"] ?? record["whenToUse"]),
            steps,
            ai_prompt: aiPrompt,
            example: str(record["example"]),
            mistakes,
            related,
            difficulty,
            estimated_minutes: num(record["estimated_minutes"] ?? record["estimatedMinutes"], 20),
            featured: bool(record["featured"]),
            download_url: str(record["download_url"] ?? record["downloadUrl"]) || null,
            sort_order: num(record["sort_order"] ?? record["sortOrder"], 0),
            author_label: str(record["author_label"] ?? record["author"]) || "AI Business Hub",
            reviewer_label: str(record["reviewer_label"] ?? record["reviewer"]) || null,
            collection_slug: str(record["collection_slug"] ?? record["collection"]) || null,
            thumbnail_url: str(record["thumbnail_url"] ?? record["thumbnail"]) || null,
            hero_image_url: str(record["hero_image_url"] ?? record["hero_image"]) || null,
            seo_title: str(record["seo_title"]) || null,
            seo_description: str(record["seo_description"]) || null,
            visibility: str(record["visibility"]) || "public",
          }
        : null,
    };
  });

  if (autoLink) autoLinkChain(rows, knownIds);

  return {
    rows,
    validCount: rows.filter((r) => r.errors.length === 0).length,
    errorCount: rows.reduce((n, r) => n + r.errors.length, 0),
    warningCount: rows.reduce((n, r) => n + r.warnings.length, 0),
    duplicateIds: [...duplicates],
    duplicateSlugs: [...duplicateSlugs],
    parseError: null,
    format,
  };
}
