import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEFENSE_MODULES } from "@/lib/defense/config";
import { useDefenseOrg } from "@/lib/queries/defense";
import { EmptyState, ErrorState, LoadingRows } from "./primitives";
import { cn } from "@/lib/utils";

function DefenseNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav aria-label="AI Defense modules" className="-mx-1 mb-6 overflow-x-auto">
      <ul className="flex min-w-max gap-1 px-1">
        <li>
          <Link
            to="/defense"
            className={cn(
              "inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-medium transition-colors",
              pathname === "/defense"
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-ink",
            )}
          >
            Dashboard
          </Link>
        </li>
        {DEFENSE_MODULES.map((module) => (
          <li key={module.slug}>
            <Link
              to={module.to}
              className={cn(
                "inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-medium transition-colors",
                pathname === module.to
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-ink",
              )}
            >
              {module.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function OrgSetup() {
  const { createOrg, suggestedName } = useDefenseOrg();
  const [name, setName] = useState(suggestedName);

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-border bg-background p-6">
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <ShieldCheck className="size-5" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-ink">Create your AI Defense workspace</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        AI Defense keeps every record inside a single organisation workspace. Only people you add
        to this organisation can see its risks, findings, evidence, and opportunities.
      </p>
      <form
        className="mt-5 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          createOrg.mutate(name);
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="org-name">Organisation name</Label>
          <Input
            id="org-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={120}
          />
        </div>
        {createOrg.error && <ErrorState message={(createOrg.error as Error).message} />}
        <Button type="submit" className="rounded-xl" disabled={createOrg.isPending}>
          {createOrg.isPending ? "Creating…" : "Create workspace"}
        </Button>
      </form>
    </div>
  );
}

export function DefenseShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { org, loading, error, role } = useDefenseOrg();

  return (
    <AppShell title={title} description={description} actions={org ? actions : undefined}>
      <DefenseNav />
      {loading ? (
        <LoadingRows />
      ) : error ? (
        <ErrorState message="We could not load your AI Defense workspace. Refresh and try again." />
      ) : !org ? (
        <OrgSetup />
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="rounded-md bg-muted px-2 py-1 font-medium text-ink">{org.name}</span>
            <span>Your role: {role}</span>
            {role === "viewer" && (
              <span className="rounded-md bg-sky/15 px-2 py-1 text-sky">
                Read-only access — you cannot add or change records
              </span>
            )}
          </div>
          {children}
        </>
      )}
    </AppShell>
  );
}

export function DefenseEmpty({ title, description }: { title: string; description: string }) {
  return <EmptyState title={title} description={description} />;
}
