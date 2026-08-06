import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser, notAuthenticated } from "../supabase";

export default defineTool({
  name: "save_asset",
  title: "Save an asset to favourites",
  description: "Add a Master Asset Vault asset to the signed-in member's saved assets.",
  inputSchema: {
    asset_id: z.string().trim().min(1).describe("Asset ID, for example MKT-F-004."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  handler: async ({ asset_id }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated;
    const supabase = supabaseForUser(ctx);
    const { error } = await supabase
      .from("favorites")
      .upsert({ user_id: ctx.getUserId(), asset_id }, { onConflict: "user_id,asset_id" });
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return { content: [{ type: "text", text: `Saved ${asset_id} to your favourites.` }] };
  },
});