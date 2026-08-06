import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser, notAuthenticated } from "../supabase";

const LIST_COLUMNS =
  "id,slug,title,subtitle,type,category,difficulty,estimated_minutes,summary,tags,status,collection_slug";

export default defineTool({
  name: "search_vault_assets",
  title: "Search the Master Asset Vault",
  description:
    "Search published frameworks, worksheets, prompt packs, templates and diagrams in the Master Asset Vault by keyword, category, type or collection.",
  inputSchema: {
    query: z.string().trim().optional().describe("Keyword matched against title and summary."),
    category: z.string().trim().optional().describe("Business category, e.g. Marketing or Finance."),
    type: z
      .enum(["Framework", "Worksheet", "Prompt", "Template", "Diagram"])
      .optional()
      .describe("Asset family to filter on."),
    collection_slug: z.string().trim().optional().describe("Collection slug to filter on."),
    limit: z.number().int().min(1).max(50).optional().describe("Maximum results (default 10)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query, category, type, collection_slug, limit }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated;
    const supabase = supabaseForUser(ctx);
    let request = supabase
      .from("assets")
      .select(LIST_COLUMNS)
      .eq("status", "Published")
      .order("sort_order", { ascending: true })
      .limit(limit ?? 10);

    if (category) request = request.eq("category", category);
    if (type) request = request.eq("type", type);
    if (collection_slug) request = request.eq("collection_slug", collection_slug);
    if (query) {
      const escaped = query.replace(/[%,()]/g, " ").trim();
      if (escaped) request = request.or(`title.ilike.%${escaped}%,summary.ilike.%${escaped}%`);
    }

    const { data, error } = await request;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? [], null, 2) }],
      structuredContent: { assets: data ?? [] },
    };
  },
});