import { useEffect, useRef, useState } from "react";
import { NotebookPen, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { useNotes } from "@/lib/queries/user-data";

export function NotesPanel({ compact = false }: { compact?: boolean }) {
  const { notes, isLoading, error, create, update, remove } = useNotes();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ title: string; body: string } | null>(null);
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const active = notes.find((n) => n.id === activeId) ?? notes[0] ?? null;

  useEffect(() => {
    if (!active) {
      setDraft(null);
      return;
    }
    setActiveId(active.id);
    setDraft({ title: active.title ?? "", body: active.body ?? "" });
  }, [active?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const scheduleSave = (id: string, patch: { title?: string; body?: string }) => {
    setSaved(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      update.mutate(
        { id, ...patch },
        {
          onSuccess: () => setSaved(true),
          onError: (err) =>
            toast.error("Could not save your note", { description: (err as Error).message }),
        },
      );
    }, 700);
  };

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return (
    <section
      aria-labelledby="notes-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <NotebookPen className="size-4.5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="notes-heading" className="text-lg font-semibold text-ink">
              Workspace notes
            </h2>
            <p className="text-xs text-muted-foreground" aria-live="polite">
              {saved ? "All changes saved to your account." : "Notes autosave to your account."}
            </p>
          </div>
        </div>
        <Button
          onClick={() =>
            create.mutate(undefined, {
              onSuccess: (note) => setActiveId(note.id),
              onError: (err) =>
                toast.error("Could not create the note", { description: (err as Error).message }),
            })
          }
          disabled={create.isPending}
          className="rounded-xl"
        >
          <Plus className="size-4" aria-hidden="true" />
          New note
        </Button>
      </div>

      {isLoading ? (
        <div className="mt-6">
          <LoadingBlock label="Loading your notes" />
        </div>
      ) : error ? (
        <div className="mt-6">
          <ErrorState description="Your notes didn't load. Please try again." />
        </div>
      ) : notes.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No notes yet"
            description="Create one to capture decisions, positioning ideas, and next steps as you build."
          />
        </div>
      ) : (
        <div className={`mt-6 grid gap-4 ${compact ? "" : "lg:grid-cols-[minmax(0,240px)_1fr]"}`}>
          <ul className="space-y-2" aria-label="Saved notes">
            {notes.map((n) => (
              <li key={n.id}>
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                    active?.id === n.id ? "border-primary/50 bg-primary/5" : "border-border"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveId(n.id)}
                    aria-current={active?.id === n.id ? "true" : undefined}
                    className="min-h-9 min-w-0 flex-1 truncate text-left text-sm font-medium text-ink"
                  >
                    {n.title || "Untitled note"}
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${n.title || "note"}`}
                    onClick={() =>
                      remove.mutate(n.id, {
                        onSuccess: () => {
                          if (activeId === n.id) setActiveId(null);
                          toast("Note deleted");
                        },
                        onError: (err) =>
                          toast.error("Could not delete the note", {
                            description: (err as Error).message,
                          }),
                      })
                    }
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          {active && draft ? (
            <div className="space-y-3">
              <label className="block text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Title
                <Input
                  value={draft.title}
                  onChange={(e) => {
                    setDraft({ ...draft, title: e.target.value });
                    scheduleSave(active.id, { title: e.target.value });
                  }}
                  className="mt-1.5 rounded-xl"
                />
              </label>
              <label className="block text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Note
                <Textarea
                  value={draft.body}
                  onChange={(e) => {
                    setDraft({ ...draft, body: e.target.value });
                    scheduleSave(active.id, { body: e.target.value });
                  }}
                  rows={compact ? 6 : 12}
                  className="mt-1.5 rounded-xl"
                />
              </label>
              <p className="text-xs text-muted-foreground">
                Last updated {new Date(active.updated_at).toLocaleString()}
              </p>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
