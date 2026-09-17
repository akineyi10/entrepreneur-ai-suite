import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const stages = [
  { name: "Start", detail: "Clarify the idea, customer and opportunity." },
  { name: "Plan", detail: "Set your strategy, position and priorities." },
  { name: "Build", detail: "Create the resources your business needs." },
  { name: "Grow", detail: "Install repeatable marketing and sales systems." },
  { name: "Automate", detail: "Turn recurring work into reliable workflows." },
  { name: "Measure", detail: "Review progress and improve what works." },
] as const;

export function BusinessLifecycle({ compact = false }: { compact?: boolean }) {
  return (
    <ol aria-label="Business lifecycle" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
      {stages.map((stage, index) => (
        <li key={stage.name} className="relative flex gap-3 lg:block">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
            {index + 1}
          </span>
          <div className={cn("min-w-0", !compact && "lg:mt-3")}>
            <p className="text-sm font-semibold text-ink">{stage.name}</p>
            {!compact && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{stage.detail}</p>}
          </div>
          {index < stages.length - 1 && (
            <ArrowRight className="absolute -right-2 top-2 hidden size-4 text-border lg:block" aria-hidden="true" />
          )}
        </li>
      ))}
    </ol>
  );
}