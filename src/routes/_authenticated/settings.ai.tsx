import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { PreviewBadge } from "@/components/ai/PreviewBadge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PROVIDER_OPTIONS,
  defaultAiSettings,
  isLiveProviderConfigured,
  useAiSettings,
  type AiProviderId,
  type AiSettings,
} from "@/lib/ai/settings";

const title = "AI settings — AI Business Hub™";
const description =
  "Choose the model provider, tone and context the AI Business Hub Copilot uses for its answers.";

export const Route = createFileRoute("/_authenticated/settings/ai")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AiSettingsPage,
});

const tones: AiSettings["tone"][] = ["Direct", "Coaching", "Analytical"];

function AiSettingsPage() {
  const [settings, setSettings] = useAiSettings();
  const provider =
    PROVIDER_OPTIONS.find((p) => p.id === settings.provider) ?? PROVIDER_OPTIONS[0]!;

  const update = (patch: Partial<AiSettings>) => setSettings({ ...settings, ...patch });

  return (
    <AppShell
      title="AI settings"
      description="Provider-agnostic configuration for the copilot, recommendations and search."
      actions={<PreviewBadge label={isLiveProviderConfigured() ? "Live provider" : "No LLM connected"} />}
    >
      <div className="grid gap-6 xl:grid-cols-[1.15fr_1fr]">
        <section className="rounded-2xl border border-border bg-background p-6 shadow-soft">
          <h2 className="font-display text-lg font-semibold text-ink">Model provider</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Selections are stored in this browser. Until a provider is connected, every answer comes
            from the deterministic demo engine.
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="ai-provider">Provider</Label>
              <Select
                value={settings.provider}
                onValueChange={(v) => {
                  const next = PROVIDER_OPTIONS.find((p) => p.id === (v as AiProviderId));
                  update({ provider: v as AiProviderId, model: next?.models[0] ?? settings.model });
                }}
              >
                <SelectTrigger id="ai-provider" className="mt-2 min-h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROVIDER_OPTIONS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="ai-model">Model</Label>
              <Select value={settings.model} onValueChange={(v) => update({ model: v })}>
                <SelectTrigger id="ai-model" className="mt-2 min-h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {provider.models.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-6">
            <Label htmlFor="ai-temperature">Creativity · {settings.temperature.toFixed(1)}</Label>
            <Slider
              id="ai-temperature"
              className="mt-4"
              min={0}
              max={1}
              step={0.1}
              value={[settings.temperature]}
              onValueChange={([v]) => update({ temperature: v ?? 0.4 })}
            />
          </div>

          <div className="mt-6">
            <span className="text-sm font-medium text-ink">Response tone</span>
            <div className="mt-3 flex flex-wrap gap-2">
              {tones.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => update({ tone: t })}
                  aria-pressed={settings.tone === t}
                  className={`min-h-11 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors ${
                    settings.tone === t
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:text-ink"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <Button
            variant="outline"
            className="mt-6 rounded-xl"
            onClick={() => setSettings(defaultAiSettings)}
          >
            Reset to defaults
          </Button>
        </section>

        <section className="space-y-6">
          <div className="rounded-2xl border border-border bg-background p-6 shadow-soft">
            <h2 className="font-display text-lg font-semibold text-ink">Context &amp; privacy</h2>
            <div className="mt-5 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <Label htmlFor="ai-context" className="flex-1 font-normal">
                  <span className="block text-sm font-medium text-ink">Use business context</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    Include your goals, favourites and progress in every answer.
                  </span>
                </Label>
                <Switch
                  id="ai-context"
                  checked={settings.useBusinessContext}
                  onCheckedChange={(v) => update({ useBusinessContext: v })}
                />
              </div>
              <div className="flex items-start justify-between gap-4">
                <Label htmlFor="ai-history" className="flex-1 font-normal">
                  <span className="block text-sm font-medium text-ink">Save chat history</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    Conversations are stored in this browser only.
                  </span>
                </Label>
                <Switch
                  id="ai-history"
                  checked={settings.saveHistory}
                  onCheckedChange={(v) => update({ saveHistory: v })}
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-ink p-6 shadow-soft">
            <h2 className="font-display text-lg font-semibold text-background">
              Bring your own model
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-background/75">
              The copilot talks to a single provider interface, so connecting a hosted model later
              requires no changes to the chat, recommendations or search experience.
            </p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}