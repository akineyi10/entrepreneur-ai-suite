import { Check } from "lucide-react";
import type { OptionCard } from "@/data/success";

export function OptionGrid({
  options,
  value,
  onChange,
  name,
}: {
  options: OptionCard[];
  value: string | null;
  onChange: (id: string) => void;
  name: string;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {options.map((option) => {
        const selected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.id)}
            className={`flex min-h-24 flex-col rounded-2xl border p-5 text-left shadow-soft transition-colors ${
              selected
                ? "border-primary bg-primary/5"
                : "border-border bg-background hover:border-primary/40"
            }`}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="font-display text-base font-semibold text-ink">{option.title}</span>
              {selected ? (
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3.5" aria-hidden="true" />
                </span>
              ) : null}
            </span>
            <span className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {option.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}