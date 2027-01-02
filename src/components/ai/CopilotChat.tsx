import { useEffect, useRef, useState } from "react";
import { Loader2, Phone, Plus, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PreviewBadge } from "./PreviewBadge";
import { VoiceCall } from "./VoiceCall";
import { conversationTitle, useConversations, type Conversation } from "@/lib/ai/conversations";
import { COPILOT_SYSTEM_PROMPT, buildVoiceSystemInstruction, contextualStarters, resolveProvider } from "@/lib/ai/provider";
import type { VoiceTurn } from "@/lib/ai/live-client";
import { useAiSettings } from "@/lib/ai/settings";
import { makeMessage, type CopilotContext } from "@/lib/ai/types";

function newConversation(): Conversation {
  return {
    id: `conv-${Date.now()}`,
    title: "New conversation",
    updatedAt: new Date().toISOString(),
    messages: [],
  };
}

export function CopilotChat({ context }: { context: CopilotContext }) {
  const [settings] = useAiSettings();
  const [conversations, setConversations] = useConversations();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [showVoice, setShowVoice] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const active = conversations.find((c) => c.id === activeId) ?? null;
  const messages = active?.messages ?? [];

  useEffect(() => {
    inputRef.current?.focus();
  }, [activeId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, pending]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || pending) return;
    setDraft("");
    setPending(true);

    const conversation = active ?? newConversation();
    const userMessage = makeMessage("user", content);
    const withUser: Conversation = {
      ...conversation,
      title: conversation.messages.length === 0 ? conversationTitle(content) : conversation.title,
      updatedAt: new Date().toISOString(),
      messages: [...conversation.messages, userMessage],
    };

    setActiveId(withUser.id);
    setConversations((prev) => {
      const rest = prev.filter((c) => c.id !== withUser.id);
      return settings.saveHistory ? [withUser, ...rest] : [withUser];
    });

    try {
      const provider = resolveProvider(settings);
      const result = await provider.complete({
        messages: withUser.messages,
        systemPrompt: `${COPILOT_SYSTEM_PROMPT} Tone: ${settings.tone}.`,
        temperature: settings.temperature,
        model: settings.model,
        context: settings.useBusinessContext
          ? context
          : { ...context, goals: [], favorites: [], business: null },
      });
      const assistant = makeMessage("assistant", result.content);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === withUser.id
            ? { ...c, updatedAt: new Date().toISOString(), messages: [...c.messages, assistant] }
            : c,
        ),
      );
    } catch {
      // AI assistance is optional: never surface a raw provider error, and never
      // block the rest of the workspace when the copilot is unavailable.
      const notice = makeMessage(
        "assistant",
        "The copilot is unavailable right now, so I couldn't answer that. Your roadmap, resources and saved outputs all still work — please try again in a moment.",
      );
      setConversations((prev) =>
        prev.map((c) =>
          c.id === withUser.id
            ? { ...c, updatedAt: new Date().toISOString(), messages: [...c.messages, notice] }
            : c,
        ),
      );
    } finally {
      setPending(false);
      inputRef.current?.focus();
    }
  }

  function appendVoiceTurns(turns: VoiceTurn[]) {
    setShowVoice(false);
    if (turns.length === 0) return;
    const conversation = active ?? newConversation();
    const voiceMessages = turns.map((t) => makeMessage(t.role, t.content));
    const firstUser = turns.find((t) => t.role === "user");
    const updated: Conversation = {
      ...conversation,
      title:
        conversation.messages.length === 0 && firstUser
          ? conversationTitle(firstUser.content)
          : conversation.title,
      updatedAt: new Date().toISOString(),
      messages: [...conversation.messages, ...voiceMessages],
    };
    setActiveId(updated.id);
    setConversations((prev) => {
      const rest = prev.filter((c) => c.id !== updated.id);
      return [updated, ...rest];
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[16rem_1fr]">
      <aside className="rounded-2xl border border-border bg-background p-4 shadow-soft">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">History</h2>
          <Button
            size="sm"
            variant="outline"
            className="rounded-xl"
            onClick={() => {
              setActiveId(null);
              setDraft("");
              inputRef.current?.focus();
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            New
          </Button>
        </div>
        {conversations.length === 0 ? (
          <p className="mt-4 text-xs text-muted-foreground">
            Conversations you start are saved to your account.
          </p>
        ) : (
          <ul className="mt-4 space-y-1">
            {conversations.map((c) => (
              <li key={c.id} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveId(c.id)}
                  aria-current={c.id === activeId ? "true" : undefined}
                  className={`min-h-11 flex-1 truncate rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                    c.id === activeId
                      ? "bg-primary/10 font-medium text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-ink"
                  }`}
                >
                  {c.title}
                </button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Delete ${c.title}`}
                  onClick={() => {
                    setConversations((prev) => prev.filter((x) => x.id !== c.id));
                    if (c.id === activeId) setActiveId(null);
                  }}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </aside>

      <section
        aria-label="Copilot conversation"
        className="flex min-h-[32rem] flex-col rounded-2xl border border-border bg-background p-6 shadow-soft"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-ink">
            AI Business Hub Copilot<sup className="ml-0.5 align-super text-[0.6rem]">™</sup>
          </h2>
          <div className="flex items-center gap-2">
            {!showVoice ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-xl"
                onClick={() => setShowVoice(true)}
              >
                <Phone className="size-4" aria-hidden="true" />
                Talk to Copilot
              </Button>
            ) : null}
            <PreviewBadge />
          </div>
        </div>

        {showVoice ? (
          <div className="mt-5">
            <VoiceCall
              systemInstruction={buildVoiceSystemInstruction(context, "a general voice call with the member")}
              kickoff="Greet the member briefly and ask what they would like to work on in their business today."
              onFinish={appendVoiceTurns}
              onCancel={() => setShowVoice(false)}
            />
          </div>
        ) : null}

        <div role="log" aria-live="polite" aria-relevant="additions" className="mt-5 flex-1 space-y-4 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-6">
              <p className="text-sm text-muted-foreground">
                Ask about your offer, pricing, launch plan or automation. The copilot answers using
                your vault assets, systems and saved goals.
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {contextualStarters(context).map((p) => (
                  <li key={p}>
                    <button
                      type="button"
                      onClick={() => void send(p)}
                      className="min-h-11 rounded-xl border border-border px-3.5 py-2 text-sm text-ink transition-colors hover:border-primary/40 hover:bg-muted/60"
                    >
                      {p}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            messages.map((m) => (
              <article
                key={m.id}
                className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
              >
                <div
                  className={
                    m.role === "user"
                      ? "max-w-[46rem] whitespace-pre-wrap rounded-2xl bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground"
                      : "max-w-[46rem] whitespace-pre-wrap text-sm leading-relaxed text-ink"
                  }
                >
                  {m.content}
                </div>
              </article>
            ))
          )}
          {pending ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              Thinking…
            </p>
          ) : null}
          <div ref={endRef} />
        </div>

        <form
          className="mt-5 flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void send(draft);
          }}
        >
          <Textarea
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(draft);
              }
            }}
            rows={2}
            aria-label="Message the copilot"
            placeholder="Ask the copilot anything about your business…"
            className="min-h-[3.25rem] resize-none rounded-xl"
          />
          <Button type="submit" size="icon" className="size-11 rounded-xl" disabled={pending || !draft.trim()}>
            <Send className="size-4" aria-hidden="true" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Conversations are saved to your account, so they are here on any device. Your selected goals, progress and relevant Hub resources are sent as context when you message Copilot. Verify important AI-generated information before acting on it.
        </p>
      </section>
    </div>
  );
}
