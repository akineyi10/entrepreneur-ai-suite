import type { FormEvent, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AuthLayout({
  title,
  subtitle,
  submitLabel,
  footer,
  children,
  onSubmit,
  pending = false,
  note,
  aside,
}: {
  title: string;
  subtitle: string;
  submitLabel: string;
  footer: ReactNode;
  children: ReactNode;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  pending?: boolean;
  note?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-brand-soft/40">
      <header className="container-page py-6">
        <Link to="/" className="inline-flex items-center gap-2.5 rounded-md">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles className="size-4.5" aria-hidden="true" />
          </span>
          <span className="font-display text-sm font-semibold text-ink">
            AI Business Hub<sup className="ml-0.5 align-super text-[0.6rem]">™</sup>
          </span>
        </Link>
      </header>

      <main id="main" className="container-page flex flex-1 items-center justify-center py-10">
        <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 shadow-lift">
          <h1 className="text-2xl font-semibold text-ink">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>

          <form className="mt-7 space-y-5" onSubmit={onSubmit}>
            {children}
            <Button type="submit" className="w-full rounded-xl" disabled={pending}>
              {pending ? (
                <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              ) : null}
              {submitLabel}
            </Button>
          </form>

          {aside}

          {note ? (
            <p className="mt-5 rounded-xl bg-muted px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              {note}
            </p>
          ) : null}

          <div className="mt-5 text-sm text-muted-foreground">{footer}</div>
        </div>
      </main>
    </div>
  );
}