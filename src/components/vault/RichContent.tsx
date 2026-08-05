import { useMemo } from "react";
import { AlertTriangle, Info, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Lightweight rich-content viewer used by every asset detail page.
 *
 * Supported syntax (a safe markdown subset — no HTML is ever rendered):
 *   ## Heading            → section heading
 *   - item / 1. item      → lists
 *   - [ ] / - [x] item    → checklist
 *   | a | b |             → table (first row = header)
 *   > note: text          → callout (note | tip | warning)
 *   ```code```            → code block
 *   /// Summary           → collapsible section, ends with ///
 */
type Block =
  | { kind: "heading"; level: 2 | 3; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "checklist"; items: { text: string; done: boolean }[] }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "callout"; tone: "note" | "tip" | "warning"; text: string }
  | { kind: "code"; text: string }
  | { kind: "collapsible"; summary: string; body: Block[] };

const CALLOUT = /^>\s*(note|tip|warning)\s*:\s*(.*)$/i;

function parse(source: string): Block[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const body: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith("```")) {
        body.push(lines[i] ?? "");
        i += 1;
      }
      i += 1;
      blocks.push({ kind: "code", text: body.join("\n") });
      continue;
    }

    if (trimmed.startsWith("///")) {
      const summary = trimmed.replace(/^\/\/\/\s*/, "") || "More detail";
      const body: string[] = [];
      i += 1;
      while (i < lines.length && (lines[i] ?? "").trim() !== "///") {
        body.push(lines[i] ?? "");
        i += 1;
      }
      i += 1;
      blocks.push({ kind: "collapsible", summary, body: parse(body.join("\n")) });
      continue;
    }

    const heading = /^(#{2,3})\s+(.*)$/.exec(trimmed);
    if (heading) {
      blocks.push({
        kind: "heading",
        level: heading[1]?.length === 3 ? 3 : 2,
        text: heading[2] ?? "",
      });
      i += 1;
      continue;
    }

    const callout = CALLOUT.exec(trimmed);
    if (callout) {
      blocks.push({
        kind: "callout",
        tone: (callout[1] ?? "note").toLowerCase() as "note" | "tip" | "warning",
        text: callout[2] ?? "",
      });
      i += 1;
      continue;
    }

    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("|")) {
        const cells = (lines[i] ?? "")
          .trim()
          .slice(1, -1)
          .split("|")
          .map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
        i += 1;
      }
      const [head, ...rest] = rows;
      if (head) blocks.push({ kind: "table", head, rows: rest });
      continue;
    }

    if (/^[-*]\s+\[[ xX]\]/.test(trimmed)) {
      const items: { text: string; done: boolean }[] = [];
      while (i < lines.length && /^[-*]\s+\[[ xX]\]/.test((lines[i] ?? "").trim())) {
        const raw = (lines[i] ?? "").trim();
        items.push({
          done: /\[[xX]\]/.test(raw),
          text: raw.replace(/^[-*]\s+\[[ xX]\]\s*/, ""),
        });
        i += 1;
      }
      blocks.push({ kind: "checklist", items });
      continue;
    }

    if (/^([-*]|\d+\.)\s+/.test(trimmed)) {
      const ordered = /^\d+\.\s+/.test(trimmed);
      const items: string[] = [];
      while (i < lines.length && /^([-*]|\d+\.)\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^([-*]|\d+\.)\s+/, ""));
        i += 1;
      }
      blocks.push({ kind: "list", ordered, items });
      continue;
    }

    const paragraph: string[] = [];
    while (i < lines.length && (lines[i] ?? "").trim() && !/^([-*#>|]|\d+\.|```|\/\/\/)/.test((lines[i] ?? "").trim())) {
      paragraph.push((lines[i] ?? "").trim());
      i += 1;
    }
    if (paragraph.length === 0) {
      paragraph.push(trimmed);
      i += 1;
    }
    blocks.push({ kind: "paragraph", text: paragraph.join(" ") });
  }

  return blocks;
}

const calloutStyles = {
  note: { icon: Info, className: "border-border bg-muted/50 text-muted-foreground" },
  tip: { icon: Lightbulb, className: "border-primary/30 bg-primary/5 text-ink" },
  warning: { icon: AlertTriangle, className: "border-destructive/30 bg-destructive/5 text-ink" },
} as const;

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        const key = `${block.kind}-${index}`;
        switch (block.kind) {
          case "heading":
            return block.level === 2 ? (
              <h3 key={key} className="mt-6 font-display text-base font-semibold text-ink first:mt-0">
                {block.text}
              </h3>
            ) : (
              <h4 key={key} className="mt-5 text-sm font-semibold text-ink">
                {block.text}
              </h4>
            );
          case "paragraph":
            return (
              <p key={key} className="mt-3 text-sm leading-relaxed text-muted-foreground first:mt-0">
                {block.text}
              </p>
            );
          case "list":
            return block.ordered ? (
              <ol key={key} className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            ) : (
              <ul key={key} className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            );
          case "checklist":
            return (
              <ul key={key} className="mt-3 space-y-2 text-sm text-muted-foreground">
                {block.items.map((item) => (
                  <li key={item.text} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded border text-[0.6rem]",
                        item.done ? "border-primary bg-primary text-primary-foreground" : "border-border",
                      )}
                    >
                      {item.done ? "✓" : ""}
                    </span>
                    <span>
                      <span className="sr-only">{item.done ? "Completed: " : "To do: "}</span>
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            );
          case "table":
            return (
              <div key={key} className="mt-4 overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      {block.head.map((cell) => (
                        <th key={cell} scope="col" className="px-3 py-2 font-semibold">
                          {cell}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex} className="border-t border-border">
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex} className="px-3 py-2 text-muted-foreground">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "callout": {
            const { icon: Icon, className } = calloutStyles[block.tone];
            return (
              <div key={key} className={cn("mt-4 flex gap-3 rounded-xl border p-4 text-sm", className)}>
                <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p className="leading-relaxed">{block.text}</p>
              </div>
            );
          }
          case "code":
            return (
              <pre
                key={key}
                className="mt-4 overflow-x-auto rounded-xl bg-ink p-4 font-mono text-xs leading-relaxed text-background/90"
              >
                <code>{block.text}</code>
              </pre>
            );
          case "collapsible":
            return (
              <details key={key} className="mt-4 rounded-xl border border-border p-4">
                <summary className="cursor-pointer text-sm font-medium text-ink">{block.summary}</summary>
                <div className="mt-3">
                  <Blocks blocks={block.body} />
                </div>
              </details>
            );
          default:
            return null;
        }
      })}
    </>
  );
}

export function RichContent({ source, className }: { source: string; className?: string }) {
  const blocks = useMemo(() => parse(source ?? ""), [source]);
  if (blocks.length === 0) return null;
  return (
    <div className={className}>
      <Blocks blocks={blocks} />
    </div>
  );
}
