import { useLocalStore } from "@/lib/local-store";
import type { AiMessage } from "./types";

export interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: AiMessage[];
}

export function useConversations() {
  return useLocalStore<Conversation[]>("aibh.copilot-conversations", []);
}

export function conversationTitle(text: string): string {
  const clean = text.trim().replace(/\s+/g, " ");
  return clean.length > 48 ? `${clean.slice(0, 48)}…` : clean || "New conversation";
}