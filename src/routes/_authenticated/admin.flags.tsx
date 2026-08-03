import { createFileRoute } from "@tanstack/react-router";
import { Panel } from "@/components/admin/OpsPrimitives";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useLocalStore } from "@/lib/local-store";

export const Route = createFileRoute("/_authenticated/admin/flags")({
  component: FeatureFlags,
});

const FLAGS = [
  { id: "live-ai-provider", label: "Live AI provider", description: "Route Copilot requests to a hosted model instead of the deterministic demo engine." },
  { id: "payments", label: "Payments & checkout", description: "Enable a real payment provider on store product pages." },
  { id: "academy", label: "Academy module", description: "Expose the Academy learning tracks in the member navigation." },
  { id: "community", label: "Community spaces", description: "Member discussion spaces attached to business systems." },
  { id: "workflow-approvals", label: "Publishing approvals", description: "Require a second reviewer before assets move to Published." },
  { id: "usage-analytics", label: "Usage telemetry", description: "Capture search terms and page views for analytics dashboards." },
] as const;

function FeatureFlags() {
  const [enabled, setEnabled] = useLocalStore<Record<string, boolean>>("admin:feature-flags", {});

  return (
    <Panel
      title="Feature flags"
      description="Toggles persist in this browser until a flag service is connected."
      source="placeholder"
    >
      <ul className="divide-y divide-border">
        {FLAGS.map((flag) => (
          <li key={flag.id} className="flex items-start justify-between gap-6 py-4 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <Label htmlFor={flag.id} className="text-sm font-medium text-ink">
                {flag.label}
              </Label>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{flag.description}</p>
            </div>
            <Switch
              id={flag.id}
              checked={Boolean(enabled[flag.id])}
              onCheckedChange={(checked) => setEnabled({ ...enabled, [flag.id]: checked })}
            />
          </li>
        ))}
      </ul>
    </Panel>
  );
}