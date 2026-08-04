import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, Check, Trash2 } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, LoadingBlock } from "@/components/state/DataStates";
import { Button } from "@/components/ui/button";
import { notificationCategories } from "@/data/success";
import { useNotifications } from "@/lib/queries/success";

const title = "Notification Center — AI Business Hub™";
const description =
  "Milestones, achievements, new assets, product updates and recommendations, all in one feed.";

export const Route = createFileRoute("/_authenticated/notifications")({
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
  component: NotificationsPage,
});

function NotificationsPage() {
  const { items, unread, isLoading, markRead, markAllRead, remove } = useNotifications();

  const labelFor = (id: string) =>
    notificationCategories.find((c) => c.id === id)?.label ?? "Update";

  return (
    <AppShell
      title="Notifications"
      description={`${unread.length} unread of ${items.length}`}
      actions={
        <Button
          variant="outline"
          className="rounded-xl"
          disabled={unread.length === 0 || markAllRead.isPending}
          onClick={() => markAllRead.mutate()}
        >
          <Check className="size-4" aria-hidden="true" />
          Mark all read
        </Button>
      }
    >
      {isLoading ? (
        <LoadingBlock label="Loading notifications" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bell className="size-5" aria-hidden="true" />}
          title="Nothing here yet"
          description="As you complete onboarding, earn achievements and we ship updates, they'll land here."
          action={
            <Button asChild className="rounded-xl">
              <Link to="/journey">Start the 7-Day Journey</Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {items.map((n) => (
            <li
              key={n.id}
              className={`rounded-2xl border p-5 shadow-soft ${
                n.read_at ? "border-border bg-background" : "border-primary/40 bg-brand-soft/40"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    {labelFor(n.category)} · {new Date(n.created_at).toLocaleString()}
                  </p>
                  <h2 className="mt-1 font-display text-base font-semibold text-ink">{n.title}</h2>
                  {n.body ? (
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{n.body}</p>
                  ) : null}
                  {n.link ? (
                    <Link
                      to={n.link}
                      className="mt-2 inline-flex rounded-md text-sm font-medium text-primary hover:underline"
                    >
                      Open
                    </Link>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  {n.read_at ? null : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-xl"
                      onClick={() => markRead.mutate(n.id)}
                    >
                      Mark read
                    </Button>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="min-h-11 min-w-11 rounded-xl"
                    aria-label={`Delete notification: ${n.title}`}
                    onClick={() => remove.mutate(n.id)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}