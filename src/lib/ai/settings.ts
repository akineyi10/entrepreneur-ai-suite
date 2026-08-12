import { useLocalStore } from "@/lib/local-store";

export type AiProviderId = "demo" | "lovable";

export interface AiSettings {
  provider: AiProviderId;
  model: string;
  temperature: number;
  tone: "Direct" | "Coaching" | "Analytical";
  useBusinessContext: boolean;
  saveHistory: boolean;
}

export const PROVIDER_OPTIONS: { id: AiProviderId; label: string; models: string[] }[] = [
  {
    id: "lovable",
    label: "AI Business Hub Copilot (live)",
    models: [
      "google/gemini-2.5-flash",
      "google/gemini-2.5-pro",
      "google/gemini-2.5-flash-lite",
      "openai/gpt-5-mini",
      "openai/gpt-5",
    ],
  },
  { id: "demo", label: "Demo engine (no LLM)", models: ["deterministic-v1"] },
];

export const defaultAiSettings: AiSettings = {
  provider: "lovable",
  model: "google/gemini-2.5-flash",
  temperature: 0.4,
  tone: "Coaching",
  useBusinessContext: true,
  saveHistory: true,
};

export function useAiSettings() {
  // v2 key: earlier builds stored the demo-only provider list.
  return useLocalStore<AiSettings>("aibh.ai-settings.v2", defaultAiSettings);
}

/**
 * Live reasoning runs server-side through the Lovable AI gateway, which is
 * always available to this app — no member-supplied key required.
 */
export function isLiveProviderConfigured(): boolean {
  return true;
}