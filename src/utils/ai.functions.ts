import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
type CompleteInput = { messages: ChatMessage[]; model: string; temperature: number };
export type CompleteResult = { content: string } | { error: string };

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const ALLOWED_MODELS = [
  "google/gemini-2.5-flash",
  "google/gemini-2.5-pro",
  "google/gemini-2.5-flash-lite",
  "openai/gpt-5-mini",
  "openai/gpt-5",
];

/** Live copilot completion through the Lovable AI gateway. */
export const aiComplete = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: CompleteInput) => {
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
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { error: "The AI service is not configured yet." };

    const model = ALLOWED_MODELS.includes(data.model) ? data.model : "google/gemini-2.5-flash";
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
      if (response.status === 402) {
        return { error: "AI credits are exhausted. Top up workspace credits to keep chatting." };
      }
      if (!response.ok) {
        console.error("[ai] gateway error", response.status, await response.text());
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
