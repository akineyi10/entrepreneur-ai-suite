import { useLocalStore } from "@/lib/local-store";

export type AiProviderId = "demo" | "openai" | "anthropic" | "gemini" | "custom";

export interface AiSettings {
  provider: AiProviderId;
  model: string;
  temperature: number;
  tone: "Direct" | "Coaching" | "Analytical";
  useBusinessContext: boolean;
  saveHistory: boolean;
}

export const PROVIDER_OPTIONS: { id: AiProviderId; label: string; models: string[] }[] = [
  { id: "demo", label: "Demo engine (no LLM)", models: ["deterministic-v1"] },
  { id: "openai", label: "OpenAI-compatible", models: ["gpt-5-mini", "gpt-5"] },
  { id: "anthropic", label: "Anthropic", models: ["claude-sonnet", "claude-haiku"] },
  { id: "gemini", label: "Google Gemini", models: ["gemini-flash", "gemini-pro"] },
  { id: "custom", label: "Custom endpoint", models: ["custom-model"] },
];

export const defaultAiSettings: AiSettings = {
  provider: "demo",
  model: "deterministic-v1",
  temperature: 0.4,
  tone: "Coaching",
  useBusinessContext: true,
  saveHistory: true,
};

export function useAiSettings() {
  return useLocalStore<AiSettings>("aibh.ai-settings", defaultAiSettings);
}

/**
 * No LLM credentials exist in this build, so every provider currently falls
 * back to the deterministic demo engine.
 */
export function isLiveProviderConfigured(): boolean {
  return false;
}