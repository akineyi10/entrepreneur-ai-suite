import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
type CompleteInput = { messages: ChatMessage[]; model: string; temperature: number };
export type CompleteResult = { content: string } | { error: string };

const GATEWAY = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const DEFAULT_MODEL = "gemini-2.5-flash";
const ALLOWED_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gemini-2.5-flash-lite",
];

/**
 * Resolves which Gemini model to call. An explicit AI_MODEL env var wins;
 * otherwise a caller-requested Gemini model is honoured (gateway-style names
 * like "google/gemini-2.5-flash" are normalised by stripping the prefix);
 * anything else falls back to the default model.
 */
function resolveModel(requested: string): string {
  const envModel = process.env["AI_MODEL"]?.trim();
  if (envModel) return envModel;
  const bare = requested.replace(/^google\//, "");
  return ALLOWED_MODELS.includes(bare) ? bare : DEFAULT_MODEL;
}

/** Live copilot completion through Google Gemini (OpenAI-compatible endpoint). */
export const aiComplete = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: CompleteInput) => {
    if (!Array.isArray(data.messages) || data.messages.length === 0) {
      throw new Error("A prompt is required");
    }
    if (data.messages.length > 40) throw new Error("Conversation too long");
    for (const message of data.messages) {
      if (typeof message.content !== "string" || message.content.length > 12_000) {
        throw new Error("Message too long");
      }
    }
    return data;
  })
  .handler(async ({ data }): Promise<CompleteResult> => {
    const apiKey = process.env["GEMINI_API_KEY"];
    if (!apiKey) return { error: "The AI service is not configured yet." };

    const model = resolveModel(data.model);
    const temperature = Math.min(1, Math.max(0, Number(data.temperature) || 0.4));

    try {
      const response = await fetch(GATEWAY, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: JSON.stringify({ model, temperature, messages: data.messages }),
      });

      if (response.status === 429) {
        return { error: "The copilot is busy right now. Please try again in a moment." };
      }
      if (!response.ok) {
        console.error("[ai] gemini error", response.status, await response.text());
        return { error: "The copilot could not answer that. Please try again." };
      }

      const payload = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const content = payload.choices?.[0]?.message?.content?.trim();
      if (!content) return { error: "The copilot returned an empty answer." };
      return { content };
    } catch (error) {
      console.error("[ai] request failed", error);
      return { error: "The copilot is unavailable right now." };
    }
  });
