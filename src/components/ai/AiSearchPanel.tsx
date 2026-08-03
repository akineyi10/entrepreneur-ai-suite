import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { groupHits, searchEverything, type SearchHit } from "@/lib/ai/search";
import type { CopilotContext } from "@/lib/ai/types";

function HitLink({ hit }: { hit: SearchHit }) {
  const body = (
    <>
      <span className="block text-sm font-semibold text-ink">{hit.title}</span>
      <span className="mt-1 block line-clamp-2 text-sm text-muted-foreground">{hit.subtitle}</span>
    </>
  );
  const className =
    "block rounded-xl border border-border p-4 transition-colors hover:border-primary/40 hover:bg-muted/50";

  if (hit.kind === "asset") {
    return (
      <Link to="/vault/$assetId" params={{ assetId: hit.id }} className={className}>
        {body}
      </Link>
    );
  }
  if (hit.kind === "product") {
    return (
      <Link to="/store/$slug" params={{ slug: hit.id }} className={className}>
        {body}
      </Link>
    );
  }
  return (
    <Link to="/business-systems" className={className}>
      {body}
    </Link>
  );
}

export function AiSearchPanel({ context }: { context: CopilotContext }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string>("all");

  const groups = useMemo(() => {
    if (query.trim().length < 2) return [];
    return groupHits(
      searchEverything(query, {
        assets: context.assets,
        systems: context.systems,
        products: context.products,
      }).slice(0, 40),
    );
  }, [query, context]);

  const visible = filter === "all" ? groups : groups.filter((g) => g.key === filter);

  return (
    <section
      aria-labelledby="ai-search-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <h2 id="ai-search-heading" className="font-display text-lg font-semibold text-ink">
        Intelligent search
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        One search across frameworks, worksheets, prompts, templates, systems and products.
      </p>

      <div className="relative mt-5">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search everything"
          placeholder="Try “pricing”, “launch plan”, “automation”…"
          className="min-h-11 rounded-xl pl-10"
        />
      </div>

      {groups.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {[{ key: "all", label: "All results" }, ...groups.map((g) => ({ key: g.key, label: g.label }))].map(
            (f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                aria-pressed={filter === f.key}
                className={`min-h-9 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  filter === f.key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            ),
          )}
        </div>
      ) : null}

      {query.trim().length < 2 ? (
        <p className="mt-6 text-sm text-muted-foreground">Type at least two characters to search.</p>
      ) : visible.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
          No matches for “{query}”. Try a broader term like “offer” or “content”.
        </p>
      ) : (
        <div className="mt-6 space-y-6">
          {visible.map((group) => (
            <div key={group.key}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {group.label} · {group.hits.length}
              </h3>
              <ul className="mt-3 grid gap-3 md:grid-cols-2">
                {group.hits.slice(0, 8).map((hit) => (
                  <li key={`${hit.kind}-${hit.id}`}>
                    <HitLink hit={hit} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}