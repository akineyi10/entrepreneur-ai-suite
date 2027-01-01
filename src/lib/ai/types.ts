import type { Asset } from "@/data/assets";
import type { BusinessSystem } from "@/data/systems";
import type { Product } from "@/lib/queries/commerce";

export type AiRole = "user" | "assistant";

export interface AiMessage {
  id: string;
  role: AiRole;
  content: string;
  createdAt: string;
}

/** Customer-approved business facts. Only what the member entered themselves. */
export interface CopilotBusinessContext {
  businessName: string | null;
  industry: string | null;
  stage: string | null;
  targetCustomer: string | null;
  primaryOffer: string | null;
  primaryGoal: string | null;
  currentMilestone: string | null;
  /** Outputs the member reviewed and saved on their roadmap — ground truth. */
  savedOutputs: { title: string; outputType: string; content: string }[];
}

/** Everything the copilot is allowed to reason about. */
export interface CopilotContext {
  assets: Asset[];
  systems: BusinessSystem[];
  products: Product[];
  goals: string[];
  favorites: string[];
  business: CopilotBusinessContext | null;
}

export interface AiCompletionRequest {
  messages: AiMessage[];
  systemPrompt: string;
  temperature: number;
  model: string;
  context: CopilotContext;
}

export interface AiCompletionResult {
  content: string;
  provider: string;
  demo: boolean;
}

/**
 * Provider contract. A future OpenAI-compatible backend only has to implement
 * this interface — no UI changes required.
 */
export interface AiProvider {
  id: string;
  label: string;
  /** False until a real backend is wired up. Drives the Preview badge. */
  configured: boolean;
  complete(request: AiCompletionRequest): Promise<AiCompletionResult>;
}

export function makeMessage(role: AiRole, content: string): AiMessage {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    content,
    createdAt: new Date().toISOString(),
  };
}
