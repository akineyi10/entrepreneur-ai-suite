import { useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { useAuth } from "@/hooks/use-auth";
import type { AiMessage } from "./types";

export interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: AiMessage[];
}

const LOCAL_KEY = "aibh.copilot-conversations";

interface ConversationRow {
  id: string;
  title: string;
  messages: AiMessage[];
  updated_at: string;
}

function toConversation(row: ConversationRow): Conversation {
  return {
    id: row.id,
    title: row.title,
    messages: Array.isArray(row.messages) ? row.messages : [],
    updatedAt: row.updated_at,
  };
}

/**
 * Copilot conversations, stored server-side per member (copilot_conversations,
 * owner-scoped by RLS) so the history a member sees is exactly what was said,
 * on any device. Keeps the [conversations, setConversations] interface the
 * chat UI already uses: writes update the cache immediately and sync the
 * difference to Supabase. Conversations saved in this browser by the old
 * local-only version are migrated up once, on first load.
 */
export function useConversations() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ["copilot-conversations", userId] as const;
  const migratedRef = useRef(false);
  const prevRef = useRef<Conversation[]>([]);

  const query = useQuery({
    queryKey,
    enabled: Boolean(userId),
    queryFn: async (): Promise<Conversation[]> => {
      const { data, error } = await supabase
        .from("copilot_conversations")
        .select("id,title,messages,updated_at")
        .order("updated_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return (data ?? []).map((row) =>
        toConversation(row as unknown as ConversationRow),
      );
    },
  });

  const conversations = query.data ?? prevRef.current;

  useEffect(() => {
    if (query.data) prevRef.current = query.data;
  }, [query.data]);

  // One-time migration of the old browser-local conversations.
  useEffect(() => {
    if (!userId || query.isLoading || migratedRef.current) return;
    migratedRef.current = true;
    if ((query.data ?? []).length > 0) return;
    try {
      const raw = window.localStorage.getItem(LOCAL_KEY);
      if (!raw) return;
      const local = JSON.parse(raw) as Conversation[];
      if (!Array.isArray(local) || local.length === 0) return;
      void (async () => {
        const rows = local.slice(0, 50).map((c) => ({
          id: c.id,
          user_id: userId,
          title: c.title,
          messages: c.messages as unknown as Json,
          updated_at: c.updatedAt,
        }));
        const { error } = await supabase.from("copilot_conversations").upsert(rows);
        if (!error) {
          window.localStorage.removeItem(LOCAL_KEY);
          void queryClient.invalidateQueries({ queryKey });
        }
      })();
    } catch {
      /* a failed migration leaves the local copy untouched */
    }
    // queryKey is stable per user; run once per sign-in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, query.isLoading]);

  const setConversations = (
        next: Conversation[] | ((prev: Conversation[]) => Conversation[]),
      ) => {
            // Resolve functional updates against the LATEST cache value, never the
            // render-scope snapshot: send() calls this twice from one closure (user
            // message, then the reply), and resolving the second call against the
            // pre-send snapshot would drop the new conversation entirely.
            const latest =
                    queryClient.getQueryData<Conversation[]>(queryKey) ?? prevRef.current;
            const value =
                    typeof next === "function"
                ? (next as (p: Conversation[]) => Conversation[])(latest)
                      : next;
    queryClient.setQueryData(queryKey, value);
    if (!userId) {
      prevRef.current = value;
      return;
    }
    const prev = prevRef.current;
    prevRef.current = value;
    const prevById = new Map(prev.map((c) => [c.id, c]));
    const nextIds = new Set(value.map((c) => c.id));
    const upserts = value.filter((c) => {
      const p = prevById.get(c.id);
      return (
        !p ||
        p.updatedAt !== c.updatedAt ||
        p.title !== c.title ||
        p.messages.length !== c.messages.length
      );
    });
    const deletions = prev.filter((c) => !nextIds.has(c.id));
    void (async () => {
      if (upserts.length > 0) {
        await supabase.from("copilot_conversations").upsert(
          upserts.map((c) => ({
            id: c.id,
            user_id: userId,
            title: c.title,
            messages: c.messages as unknown as Json,
            updated_at: c.updatedAt,
          })),
        );
      }
      for (const d of deletions) {
        await supabase.from("copilot_conversations").delete().eq("id", d.id);
      }
    })();
  };

  return [conversations, setConversations] as const;
}

export function conversationTitle(text: string): string {
  const clean = text.trim().replace(/\s+/g, " ");
  return clean.length > 48 ? `${clean.slice(0, 48)}…` : clean || "New conversation";
}
