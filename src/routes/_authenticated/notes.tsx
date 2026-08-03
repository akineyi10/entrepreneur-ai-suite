import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { NotesPanel } from "@/components/workspace/NotesPanel";

const title = "Workspace Notes — AI Business Hub™";
const description =
  "Capture, edit, and autosave business notes locally inside your AI Business Hub workspace.";

export const Route = createFileRoute("/_authenticated/notes")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NotesPage,
});

function NotesPage() {
  return (
    <AppShell
      title="Workspace notes"
      description="Everything you write here autosaves to this browser only."
    >
      <NotesPanel />
    </AppShell>
  );
}
