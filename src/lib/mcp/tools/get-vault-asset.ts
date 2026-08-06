import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser, notAuthenticated } from "../supabase";

const DETAIL_COLUMNS =
  "id,slug,title,subtitle,type,category,version,status,tags,summary,description,purpose,why_it_matters,when_to_use,related,difficulty,estimated_minutes,collection_slug,download_url";

export default defineTool({
  name: "get_vault_asset",
  title: "Get a vault asset",
  description:
    "Fetch the full detail of one Master Asset Vault asset by its ID, including the steps, AI prompt, worked example and common mistakes.",
  inputSchema: {
    asset_id: z.string().trim().min(1).describe("Asset ID, for example MKT-F-004."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ asset_id }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated;
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("assets")
      .select(DETAIL_COLUMNS)
      .eq("id", asset_id)
      .maybeSingle();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data) return { content: [{ type: "text", text: `No asset found for ${asset_id}.` }], isError: true };

    const { data: body } = await supabase.rpc("get_asset_content", { _asset_id: asset_id });
    const content = Array.isArray(body) ? body[0] : body;
    const asset = { ...data, ...(content ?? {}) };
    return {
      content: [{ type: "text", text: JSON.stringify(asset, null, 2) }],
      structuredContent: { asset },
    };
  },
});