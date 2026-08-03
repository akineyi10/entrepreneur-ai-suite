import { useState } from "react";
import { NotebookPen, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLocalStore } from "@/lib/local-store";

export interface Note {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}

const EMPTY: Note[] = [];

export function NotesPanel({ compact = false }: { compact?: boolean }) {
  const [notes, setNotes] = useLocalStore<Note[]>("aibh:notes", EMPTY);
  const [activeId, setActiveId] = useState<string | null>(null);

  const active = notes.find((n) => n.id === activeId) ?? notes[0] ?? null;

  const createNote = () => {
    const note: Note = {
      id: `note-${Date.now()}`,
      title: "Untitled note",
      body: "",
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [note, ...prev]);
    setActiveId(note.id);
  };

  const updateNote = (id: string, patch: Partial<Note>) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n)),
    );
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (activeId === id) setActiveId(null);
    toast("Note deleted", { description: "Removed from this browser." });
  };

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
            <p className="text-xs text-muted-foreground">
              Autosaved to this browser only — nothing leaves your device.
            </p>
          </div>
        </div>
        <Button onClick={createNote} className="rounded-xl">
          <Plus className="size-4" aria-hidden="true" />
          New note
        </Button>
      </div>

      {notes.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No notes yet. Create one to capture decisions as you build.
        </p>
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
                    onClick={() => deleteNote(n.id)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          {active ? (
            <div className="space-y-3">
              <label className="block text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Title
                <Input
                  value={active.title}
                  onChange={(e) => updateNote(active.id, { title: e.target.value })}
                  className="mt-1.5 rounded-xl"
                />
              </label>
              <label className="block text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Note
                <Textarea
                  value={active.body}
                  onChange={(e) => updateNote(active.id, { body: e.target.value })}
                  rows={compact ? 6 : 10}
                  placeholder="What did you decide, and what happens next?"
                  className="mt-1.5 rounded-xl"
                />
              </label>
              <p className="text-xs text-muted-foreground">
                Saved automatically · {new Date(active.updatedAt).toLocaleString()}
              </p>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
