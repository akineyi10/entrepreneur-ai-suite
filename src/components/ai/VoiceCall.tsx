import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, MicOff, PhoneOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { createVoiceSession } from "@/utils/voice.functions";
import { LiveVoiceSession, type VoiceTurn } from "@/lib/ai/live-client";

interface VoiceCallProps {
  systemInstruction: string;
  kickoff: string;
  onFinish: (turns: VoiceTurn[]) => void;
  onCancel: () => void;
}

type CallPhase = "starting" | "live" | "reconnecting" | "error";

function formatElapsed(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * A live voice call with the Copilot. The server checkpoint (tier + monthly
 * minutes) runs before any audio moves; minutes are metered into voice_usage
 * as the call runs. When the call ends, its transcript is handed to the
 * parent so it lands in the member's conversation history.
 */
export function VoiceCall({ systemInstruction, kickoff, onFinish, onCancel }: VoiceCallProps) {
  const { userId } = useAuth();
  const [phase, setPhase] = useState<CallPhase>("starting");
  const [errorText, setErrorText] = useState("");
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [minutesLeft, setMinutesLeft] = useState<number | null>(null);
  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [liveUser, setLiveUser] = useState("");
  const [liveAssistant, setLiveAssistant] = useState("");

  const sessionRef = useRef<LiveVoiceSession | null>(null);
  const usageIdRef = useRef<string | null>(null);
  const turnsRef = useRef<VoiceTurn[]>([]);
  const elapsedRef = useRef(0);
  const finishedRef = useRef(false);
  const errorRef = useRef("");

  useEffect(() => {
    let cancelled = false;

    async function recordUsage(seconds: number) {
      if (!usageIdRef.current) return;
      await supabase
        .from("voice_usage")
        .update({ seconds })
        .eq("id", usageIdRef.current);
    }

    async function start() {
      const result = await createVoiceSession();
      if (cancelled) return;
      if ("error" in result) {
        setErrorText(result.error);
        setPhase("error");
        return;
      }
      setMinutesLeft(result.minutesLeft);

      if (userId) {
        const { data } = await supabase
          .from("voice_usage")
          .insert({ user_id: userId, seconds: 0 })
          .select("id")
          .single();
        if (data) usageIdRef.current = data.id;
      }

      const session = new LiveVoiceSession({
        onReady: () => session.sendKickoff(kickoff),
        onStateChange: (state) => {
          if (state === "live") setPhase("live");
          if (state === "reconnecting") setPhase("reconnecting");
        },
        onUserTranscript: (text) => setLiveUser(text),
        onAssistantTranscript: (text) => setLiveAssistant(text),
        onTurn: (turn) => {
          turnsRef.current = [...turnsRef.current, turn];
          setTurns(turnsRef.current);
        },
        onError: (message) => {
          errorRef.current = message;
          setErrorText(message);
        },
        onClose: () => {
          if (finishedRef.current) return;
          void recordUsage(elapsedRef.current);
          if (turnsRef.current.length > 0) {
            finishedRef.current = true;
            onFinish(turnsRef.current);
          } else if (errorRef.current) {
            // Keep the panel open so the member can read why the call ended.
            setPhase("error");
          } else {
            finishedRef.current = true;
            onFinish(turnsRef.current);
          }
        },
      });
      sessionRef.current = session;
      try {
        await session.connect(result.token, result.model, systemInstruction);
      } catch (err) {
        if (!cancelled) {
          setErrorText(
            err instanceof Error && err.message
              ? err.message
              : "The call could not connect. Please try again.",
          );
          setPhase("error");
        }
      }
    }

    void start();

    const timer = setInterval(() => {
      elapsedRef.current += 1;
      setElapsed(elapsedRef.current);
      if (elapsedRef.current % 30 === 0) void recordUsage(elapsedRef.current);
    }, 1000);

    return () => {
      cancelled = true;
      clearInterval(timer);
      sessionRef.current?.close();
      if (!finishedRef.current) {
        finishedRef.current = true;
        void recordUsage(elapsedRef.current);
      }
    };
    // Start once per mount; props are fixed for the life of the panel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function endCall() {
    if (finishedRef.current) return;
    finishedRef.current = true;
    void (async () => {
      if (usageIdRef.current) {
        await supabase
          .from("voice_usage")
          .update({ seconds: elapsedRef.current })
          .eq("id", usageIdRef.current);
      }
    })();
    sessionRef.current?.close();
    onFinish(turnsRef.current);
  }

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    sessionRef.current?.setMuted(next);
  }

  return (
    <div className="mb-5 rounded-2xl border border-primary/30 bg-primary/5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`relative flex size-3 ${
              phase === "live" ? "" : "opacity-40"
            }`}
            aria-hidden="true"
          >
            {phase === "live" ? (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:animate-none" />
            ) : null}
            <span className="relative inline-flex size-3 rounded-full bg-primary" />
          </span>
          <p className="text-sm font-semibold text-ink">
            {phase === "starting" && "Connecting your call…"}
            {phase === "live" && "Live call with your Copilot"}
            {phase === "reconnecting" && "Reconnecting…"}
            {phase === "error" && "Voice call"}
          </p>
          {phase === "live" || phase === "reconnecting" ? (
            <p className="text-sm tabular-nums text-muted-foreground">
              {formatElapsed(elapsed)}
              {minutesLeft !== null
                ? ` · ${minutesLeft} min left this month`
                : ""}
            </p>
          ) : null}
        </div>
        {phase !== "error" ? (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={muted ? "destructive" : "outline"}
              className="rounded-xl"
              onClick={toggleMute}
              disabled={phase === "starting"}
            >
              {muted ? (
                <MicOff className="size-4" aria-hidden="true" />
              ) : (
                <Mic className="size-4" aria-hidden="true" />
              )}
              {muted ? "Unmute" : "Mute"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              className="rounded-xl"
              onClick={endCall}
            >
              <PhoneOff className="size-4" aria-hidden="true" />
              End call
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-xl"
            onClick={onCancel}
          >
            Close
          </Button>
        )}
      </div>

      {phase === "starting" ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2
            className="size-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          Checking your membership and setting up the call…
        </p>
      ) : null}

      {phase === "error" ? (
        <p className="mt-4 text-sm leading-relaxed text-ink">{errorText}</p>
      ) : null}

      {phase === "live" || phase === "reconnecting" ? (
        <div className="mt-4 space-y-2 text-sm leading-relaxed" aria-live="polite">
          {turns.map((t, i) => (
            <p key={i} className={t.role === "user" ? "text-ink" : "text-muted-foreground"}>
              <span className="font-medium">{t.role === "user" ? "You: " : "Copilot: "}</span>
              {t.content}
            </p>
          ))}
          {liveAssistant ? (
            <p className="text-muted-foreground">
              <span className="font-medium">Copilot: </span>
              {liveAssistant}
            </p>
          ) : null}
          {liveUser ? (
            <p className="text-ink">
              <span className="font-medium">You: </span>
              {liveUser}
            </p>
          ) : null}
          {!turns.length && !liveAssistant && !liveUser ? (
            <p className="text-muted-foreground">
              {muted
                ? "You are muted. Unmute when you are ready to speak."
                : "Speak whenever you are ready — your Copilot is listening."}
            </p>
          ) : null}
        </div>
      ) : null}

      {errorText && phase !== "error" ? (
        <p className="mt-3 text-xs text-muted-foreground">{errorText}</p>
      ) : null}
    </div>
  );
}
