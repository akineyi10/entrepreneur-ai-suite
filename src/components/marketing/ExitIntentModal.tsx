import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Gift, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "abh:exit-intent-dismissed";

/**
 * Exit-intent placeholder. Fires once per browser on desktop pointer-exit and
 * offers the top-converting lead magnet.
 */
export function ExitIntentModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem(STORAGE_KEY) === "1") return;
    const onLeave = (e: MouseEvent) => {
      if (e.clientY <= 0) setOpen(true);
    };
    document.addEventListener("mouseout", onLeave);
    return () => document.removeEventListener("mouseout", onLeave);
  }, []);

  function dismiss() {
    window.localStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-intent-title"
        className="relative w-full max-w-md rounded-2xl border border-border bg-background p-6 shadow-soft"
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-md p-1 text-muted-foreground hover:text-ink"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Gift className="size-5" aria-hidden="true" />
        </span>
        <h2 id="exit-intent-title" className="mt-4 font-display text-lg font-semibold text-ink">
          Before you go — take the free prompt pack
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          100+ business prompts in the PROMPT+ structure, added straight to your library.
        </p>
        <div className="mt-5 flex gap-2">
          <Button asChild className="rounded-xl" onClick={dismiss}>
            <Link to="/prompt-pack">Claim the pack</Link>
          </Button>
          <Button variant="ghost" className="rounded-xl" onClick={dismiss}>
            No thanks
          </Button>
        </div>
      </div>
    </div>
  );
}