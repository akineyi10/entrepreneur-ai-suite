import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser, notAuthenticated } from "../supabase";

export default defineTool({
  name: "create_note",
  title: "Create a note",
  description: "Save a new workspace note for the signed-in member.",
  inputSchema: {
    title: z.string().trim().min(1).describe("Short note title."),
    body: z.string().trim().min(1).describe("Note content."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async ({ title, body }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated;
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("notes")
      .insert({ user_id: ctx.getUserId(), title, body })
      .select("id,title,body,created_at")
      .single();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: `Saved note "${data.title}".` }],
      structuredContent: { note: data },
    };
  },
});