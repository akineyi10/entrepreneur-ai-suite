import type { AssetType } from "@/data/assets";

/** Entities the Import Center understands, one template per content family. */
export const IMPORT_ENTITIES = [
  "Frameworks",
  "Worksheets",
  "Prompt Packs",
  "Templates",
  "Diagrams",
  "Business Systems",
  "Courses",
  "Products",
] as const;

export type ImportEntity = (typeof IMPORT_ENTITIES)[number];

export interface EntityTemplate {
  entity: ImportEntity;
  /** Asset type written to the vault. `null` = validation-only (dry run). */
  assetType: AssetType | null;
  idPrefix: string;
  /** Fields that must be present on every row. */
  required: string[];
  /** Optional fields accepted by the importer. */
  optional: string[];
  description: string;
}

const BASE_REQUIRED = ["id", "title", "type", "category", "summary"];
const BASE_OPTIONAL = [
  "slug",
  "subtitle",
  "version",
  "status",
  "tags",
  "description",
  "purpose",
  "why_it_matters",
  "when_to_use",
  "steps",
  "ai_prompt",
  "example",
  "mistakes",
  "related",
  "difficulty",
  "estimated_minutes",
  "featured",
  "download_url",
  "sort_order",
  "author_label",
  "reviewer_label",
  "collection_slug",
  "thumbnail_url",
  "hero_image_url",
  "seo_title",
  "seo_description",
  "visibility",
];

export const ENTITY_TEMPLATES: Record<ImportEntity, EntityTemplate> = {
  Frameworks: {
    entity: "Frameworks",
    assetType: "Framework",
    idPrefix: "F",
    required: BASE_REQUIRED,
    optional: BASE_OPTIONAL,
    description: "Core teaching frameworks. Anchor record for every module chain.",
  },
  Worksheets: {
    entity: "Worksheets",
    assetType: "Worksheet",
    idPrefix: "W",
    required: BASE_REQUIRED,
    optional: BASE_OPTIONAL,
    description: "Fill-in companions that apply a framework to the member's business.",
  },
  "Prompt Packs": {
    entity: "Prompt Packs",
    assetType: "Prompt",
    idPrefix: "P",
    required: [...BASE_REQUIRED, "ai_prompt"],
    optional: BASE_OPTIONAL,
    description: "AI prompt libraries paired with a framework and worksheet.",
  },
  Templates: {
    entity: "Templates",
    assetType: "Template",
    idPrefix: "T",
    required: BASE_REQUIRED,
    optional: BASE_OPTIONAL,
    description: "Ready-to-use documents, trackers and swipe files.",
  },
  Diagrams: {
    entity: "Diagrams",
    assetType: "Diagram",
    idPrefix: "D",
    required: BASE_REQUIRED,
    optional: BASE_OPTIONAL,
    description: "Visual maps and one-page explainers for each module.",
  },
  "Business Systems": {
    entity: "Business Systems",
    assetType: "Business System",
    idPrefix: "BS",
    required: BASE_REQUIRED,
    optional: BASE_OPTIONAL,
    description: "Multi-asset operating systems that sequence a full workflow.",
  },
  Courses: {
    entity: "Courses",
    assetType: "Course",
    idPrefix: "C",
    required: BASE_REQUIRED,
    optional: BASE_OPTIONAL,
    description: "Academy courses that teach a collection end to end.",
  },
  Products: {
    entity: "Products",
    assetType: null,
    idPrefix: "PRD",
    required: ["id", "title", "category", "summary"],
    optional: [...BASE_OPTIONAL, "price_label", "access_type"],
    description:
      "Commerce bundles. Validated as a dry run — catalogue writes go through the product manager.",
  },
};

/** Entities that write to the vault on commit. */
export const LIVE_IMPORT_ENTITIES: ImportEntity[] = IMPORT_ENTITIES.filter(
  (e) => ENTITY_TEMPLATES[e].assetType !== null,
);

/** URL-safe slug derived from the asset title (stable, lower-case, deduped). */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[™®©]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const TEMPLATE_COLUMNS = [
  "id",
  "slug",
  "title",
  "subtitle",
  "type",
  "category",
  "version",
  "status",
  "tags",
  "summary",
  "description",
  "purpose",
  "why_it_matters",
  "when_to_use",
  "steps",
  "ai_prompt",
  "example",
  "mistakes",
  "related",
  "difficulty",
  "estimated_minutes",
  "featured",
  "download_url",
  "sort_order",
  "collection_slug",
  "thumbnail_url",
  "hero_image_url",
  "seo_title",
  "seo_description",
  "visibility",
];

function exampleRecord(entity: ImportEntity) {
  const t = ENTITY_TEMPLATES[entity];
  const type = t.assetType ?? "Download";
  return {
    id: `${t.idPrefix}-001`,
    slug: slugify(`Example ${type} ${t.idPrefix}-001`),
    title: `Example ${type}`,
    subtitle: `${type} · Foundations`,
    type,
    category: "Foundations",
    version: "1.0",
    status: "Draft",
    tags: ["foundations", "collection-001"],
    summary: "One sentence describing what this asset does for the member.",
    description: "The full description shown on the asset detail page.",
    purpose: "What the member should use it for.",
    why_it_matters: "Why this matters to a business owner.",
    when_to_use: "The moment this asset is the right tool.",
    steps: ["Step one", "Step two", "Step three"],
    ai_prompt: "You are a senior advisor. Context: [...]. Objective: [...].",
    example: "A short worked example.",
    mistakes: ["A common mistake"],
    related: ["F-001", "W-001"],
    difficulty: "Beginner",
    estimated_minutes: 20,
    featured: false,
    download_url: "",
    sort_order: 1,
    collection_slug: "business-foundations",
    thumbnail_url: "",
    hero_image_url: "",
    seo_title: `Example ${type} — AI Business Hub™`,
    seo_description: "Search snippet shown in Google results for this asset.",
    visibility: "public",
  } as Record<string, unknown>;
}

function csvCell(value: unknown): string {
  const raw = Array.isArray(value) ? value.join(",") : String(value ?? "");
  return /[",\n]/.test(raw) ? `"${raw.replace(/"/g, '""')}"` : raw;
}

/** Downloadable CSV template for an entity (header + one example row). */
export function csvTemplate(entity: ImportEntity): string {
  const record = exampleRecord(entity);
  return [
    TEMPLATE_COLUMNS.join(","),
    TEMPLATE_COLUMNS.map((c) => csvCell(record[c])).join(","),
  ].join("\n");
}

/** Downloadable JSON template for an entity. */
export function jsonTemplate(entity: ImportEntity): string {
  return JSON.stringify([exampleRecord(entity)], null, 2);
}
