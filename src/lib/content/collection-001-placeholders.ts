import type { AssetType } from "@/data/assets";
import type { AssetImportRow } from "@/lib/content/import-schema";
import { slugify } from "@/lib/content/import-templates";

/** Collection 001 — Business Foundations™ reserves 25 modules × 5 asset families. */
export const COLLECTION_001_MODULES = 25;

const FAMILIES: { prefix: string; type: AssetType; noun: string }[] = [
  { prefix: "F", type: "Framework", noun: "Framework" },
  { prefix: "W", type: "Worksheet", noun: "Worksheet" },
  { prefix: "P", type: "Prompt", noun: "Prompt Pack" },
  { prefix: "T", type: "Template", noun: "Template" },
  { prefix: "D", type: "Diagram", noun: "Diagram" },
];

const pad = (n: number) => String(n).padStart(3, "0");

/**
 * Placeholder records that reserve every Collection 001 permanent ID.
 * They import with `skipExisting` so authored content is never overwritten.
 */
export function collection001Placeholders(): AssetImportRow[] {
  const rows: AssetImportRow[] = [];
  for (let module = 1; module <= COLLECTION_001_MODULES; module += 1) {
    const number = pad(module);
    for (const family of FAMILIES) {
      const id = `${family.prefix}-${number}`;
      const title = `Module ${module} ${family.noun} (reserved)`;
      rows.push({
        id,
        slug: slugify(`${title} ${id}`),
        title,
        subtitle: `${family.noun} · Business Foundations`,
        type: family.type,
        category: "Foundations",
        version: "0.1",
        status: "Draft",
        tags: ["collection-001", "business-foundations", slugify(family.noun)],
        summary: `Reserved slot for the Module ${module} ${family.noun.toLowerCase()} in Collection 001 — Business Foundations™.`,
        description: `Reserved slot for the Module ${module} ${family.noun.toLowerCase()} in Collection 001 — Business Foundations™.`,
        purpose: "Placeholder record awaiting authored content.",
        why_it_matters: "Holds the permanent ID so relationships stay stable.",
        when_to_use: "Replaced when the authored content is imported.",
        steps: [],
        ai_prompt: "",
        example: "",
        mistakes: [],
        related: FAMILIES.filter((f) => f.prefix !== family.prefix).map(
          (f) => `${f.prefix}-${number}`,
        ),
        difficulty: "Beginner",
        estimated_minutes: 20,
        featured: false,
        download_url: null,
        sort_order: module,
        author_label: "AI Business Hub",
        reviewer_label: null,
        collection_slug: "business-foundations",
        thumbnail_url: null,
        hero_image_url: null,
        seo_title: null,
        seo_description: null,
        visibility: "public",
      });
    }
  }
  return rows;
}
