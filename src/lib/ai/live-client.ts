/**
 * Gemini Live voice session over a raw WebSocket, using a single-use
 * ephemeral token minted by our server (the API key never reaches the
 * browser). Audio in: microphone PCM 16 kHz. Audio out: PCM 24 kHz,
 * scheduled gaplessly and flushed when the member interrupts. Speech is
 * transcribed on both sides; finished turns are handed back so the call
 * lands in the member's conversation history.
 */

export interface VoiceTurn {
  role: "user" | "assistant";
  content: string;
}

export interface LiveCallbacks {
  onReady?: () => void;
  onUserTranscript?: (text: string) => void;
  onAssistantTranscript?: (text: string) => void;
  onTurn?: (turn: VoiceTurn) => void;
  onStateChange?: (state: "connecting" | "live" | "reconnecting") => void;
  onError?: (message: string) => void;
  onClose?: () => void;
}

const WS_BASE =
  "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained";
const VOICE_NAME = "Kore";

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

interface ServerMessage {
  setupComplete?: unknown;
  sessionResumptionUpdate?: { resumable?: boolean; newHandle?: string };
  goAway?: { timeLeft?: string };
  serverContent?: {
    interrupted?: boolean;
    turnComplete?: boolean;
    inputTranscription?: { text?: string };
    outputTranscription?: { text?: string };
    modelTurn?: {
      parts?: { inlineData?: { data?: string; mimeType?: string } }[];
    };
  };
}

export class LiveVoiceSession {
  private ws: WebSocket | null = null;
  private token = "";
  private model = "";
  private systemInstruction = "";
  private callbacks: LiveCallbacks;
  private micStream: MediaStream | null = null;
  private captureCtx: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private muted = false;
  private closedByUser = false;
  private resumeHandle: string | null = null;
  private reconnects = 0;
  private established = false;
  private playCtx: AudioContext | null = null;
  private playGain: GainNode | null = null;
  private nextPlayTime = 0;
  private userText = "";
  private assistantText = "";

  constructor(callbacks: LiveCallbacks) {
    this.callbacks = callbacks;
  }

  async connect(token: string, model: string, systemInstruction: string) {
    this.token = token;
    this.model = model;
    this.systemInstruction = systemInstruction;
    this.callbacks.onStateChange?.("connecting");
    await this.openSocket();
    try {
      await this.startMicrophone();
    } catch {
      throw new Error(
        "Your microphone could not be opened. Check this site's microphone permission in your browser, then try again.",
      );
    }
  }

  private openSocket(resume = false): Promise<void> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(
        `${WS_BASE}?access_token=${encodeURIComponent(this.token)}`,
      );
      this.ws = ws;
      ws.binaryType = "arraybuffer";
      
      let settled = false;
      const setupTimer = setTimeout(() => {
        if (!settled) {
          settled = true;
          try {
            ws.close();
          } catch {
            /* ignore */
          }
          reject(
            new Error(
              "Google did not answer the voice connection in time. Please try again.",
            ),
          );
        }
      }, 20000);

      ws.onopen = () => {
        const setup: Record<string, unknown> = {
          model: `models/${this.model}`,
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: VOICE_NAME },
              },
            },
          },
          systemInstruction: { parts: [{ text: this.systemInstruction }] },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          sessionResumption: resume
            ? { handle: this.resumeHandle ?? undefined }
            : {},
        };
        ws.send(JSON.stringify({ setup }));
      };

      ws.onmessage = (event) => {
        // Live replies arrive as binary frames, not text: decode the
        // ArrayBuffer (binaryType above) before parsing, or every message —
        // including setupComplete — is silently dropped.
        let raw: string;
        if (typeof event.data === "string") {
          raw = event.data;
        } else if (event.data instanceof ArrayBuffer) {
          raw = new TextDecoder().decode(event.data);
        } else {
          return;
        }
        let message: ServerMessage;
        try {
          message = JSON.parse(raw) as ServerMessage;
        } catch {
          return;
        }
        if (message.setupComplete !== undefined) {
          this.established = true;
          if (!settled) {
            settled = true;
            clearTimeout(setupTimer);
            this.callbacks.onStateChange?.("live");
            this.callbacks.onReady?.();
            resolve();
          }
          return;
        }
        this.handleServerMessage(message);
      };

      ws.onerror = () => {
        if (!settled) {
          settled = true;
          clearTimeout(setupTimer);
          reject(new Error("The voice connection failed to open."));
        }
      };

      ws.onclose = (event) => {
        if (this.closedByUser) {
          this.callbacks.onClose?.();
          return;
        }
        if (!settled) {
          settled = true;
          clearTimeout(setupTimer);
          reject(
            new Error(
              `The voice connection closed before it started (code ${event.code})${event.reason ? `: ${event.reason}` : ""}.`,
            ),
          );
          return;
        }
        // Settled but never established (e.g. the setup timeout already
        // rejected): the rejection carries the error — nothing more to do.
        if (!this.established) return;
        void this.tryResume();
      };
    });
  }

  private async tryResume() {
    if (this.closedByUser) return;
    if (!this.resumeHandle || this.reconnects >= 3) {
      this.callbacks.onError?.(
        "The call connection dropped. Your transcript so far is saved below.",
      );
      this.callbacks.onClose?.();
      return;
    }
    this.reconnects += 1;
    this.callbacks.onStateChange?.("reconnecting");
    try {
      await this.openSocket(true);
      this.callbacks.onStateChange?.("live");
    } catch {
      this.callbacks.onError?.(
        "The call connection dropped. Your transcript so far is saved below.",
      );
      this.callbacks.onClose?.();
    }
  }

  private handleServerMessage(message: ServerMessage) {
    if (message.sessionResumptionUpdate?.newHandle) {
      this.resumeHandle = message.sessionResumptionUpdate.newHandle;
    }
    if (message.goAway) {
      // Google ends sessions around 10 minutes without resumption; reconnect
      // with the stored handle before the deadline instead of dropping.
      const ws = this.ws;
      if (ws && this.resumeHandle) ws.close();
      return;
    }
    const content = message.serverContent;
    if (!content) return;

    if (content.interrupted) this.flushPlayback();

    for (const part of content.modelTurn?.parts ?? []) {
      if (part.inlineData?.data) this.playAudioChunk(part.inlineData.data);
    }
    if (content.inputTranscription?.text) {
      this.userText += content.inputTranscription.text;
      this.callbacks.onUserTranscript?.(this.userText);
    }
    if (content.outputTranscription?.text) {
      this.assistantText += content.outputTranscription.text;
      this.callbacks.onAssistantTranscript?.(this.assistantText);
    }
    if (content.turnComplete) {
      const user = this.userText.trim();
      const assistant = this.assistantText.trim();
      if (user) this.callbacks.onTurn?.({ role: "user", content: user });
      if (assistant)
        this.callbacks.onTurn?.({ role: "assistant", content: assistant });
      this.userText = "";
      this.assistantText = "";
      this.callbacks.onUserTranscript?.("");
      this.callbacks.onAssistantTranscript?.("");
    }
  }

  private async startMicrophone() {
    this.micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
    });
    const ctx = new AudioContext({ sampleRate: 16000 });
    this.captureCtx = ctx;
    const source = ctx.createMediaStreamSource(this.micStream);
    this.sourceNode = source;
    // ScriptProcessor is deprecated but universally supported; the capture
    // context runs at 16 kHz so no resampling is needed.
    const processor = ctx.createScriptProcessor(4096, 1, 1);
    this.processor = processor;
    processor.onaudioprocess = (event) => {
      if (this.muted || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
        return;
      }
      const input = event.inputBuffer.getChannelData(0);
      const pcm = new Int16Array(input.length);
      for (let i = 0; i < input.length; i++) {
        const s = Math.max(-1, Math.min(1, input[i] ?? 0));
        pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
      const data = bytesToBase64(new Uint8Array(pcm.buffer));
      this.ws.send(
        JSON.stringify({
          realtimeInput: {
            audio: { data, mimeType: "audio/pcm;rate=16000" },
          },
        }),
      );
    };
    source.connect(processor);
    processor.connect(ctx.destination);
  }

  private ensurePlayContext(): AudioContext {
    if (!this.playCtx) {
      this.playCtx = new AudioContext({ sampleRate: 24000 });
      this.playGain = this.playCtx.createGain();
      this.playGain.connect(this.playCtx.destination);
      this.nextPlayTime = 0;
    }
    return this.playCtx;
  }

  private playAudioChunk(base64: string) {
    const ctx = this.ensurePlayContext();
    const bytes = base64ToBytes(base64);
    const samples = new Int16Array(
      bytes.buffer,
      bytes.byteOffset,
      Math.floor(bytes.byteLength / 2),
    );
    const buffer = ctx.createBuffer(1, samples.length, 24000);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) channel[i] = (samples[i] ?? 0) / 0x8000;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.playGain!);
    const startAt = Math.max(this.nextPlayTime, ctx.currentTime);
    source.start(startAt);
    this.nextPlayTime = startAt + buffer.duration;
  }

  private flushPlayback() {
    if (!this.playCtx || !this.playGain) return;
    this.playGain.disconnect();
    this.playGain = this.playCtx.createGain();
    this.playGain.connect(this.playCtx.destination);
    this.nextPlayTime = 0;
  }

  /** Ask the Copilot to speak first (used for the greeting / step intro). */
  sendKickoff(text: string) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(
      JSON.stringify({
        clientContent: {
          turns: [{ role: "user", parts: [{ text }] }],
          turnComplete: true,
        },
      }),
    );
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  close() {
    this.closedByUser = true;
    try {
      this.processor?.disconnect();
      this.sourceNode?.disconnect();
      this.micStream?.getTracks().forEach((t) => t.stop());
      void this.captureCtx?.close();
      void this.playCtx?.close();
      this.ws?.close(1000);
    } catch {
      /* closing is best-effort */
    }
  }
}
