import { Sparkles } from "lucide-react";

export function PreviewBadge({ label = "Preview — deterministic demo engine" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
      <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
      {label}
    </span>
  );
}