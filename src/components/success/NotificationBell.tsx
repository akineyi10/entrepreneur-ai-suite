import { Link } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNotifications } from "@/lib/queries/success";

export function NotificationBell() {
  const { items, unread, markAllRead, isLoading } = useNotifications();
  const recent = items.slice(0, 6);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative min-h-11 min-w-11 rounded-xl"
          aria-label={
            unread.length > 0 ? `Notifications, ${unread.length} unread` : "Notifications"
          }
        >
          <Bell className="size-5" aria-hidden="true" />
          {unread.length > 0 ? (
            <span className="absolute right-1.5 top-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[0.6rem] font-semibold leading-4 text-primary-foreground">
              {unread.length > 9 ? "9+" : unread.length}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <p className="text-sm font-semibold text-ink">Notifications</p>
          {unread.length > 0 ? (
            <button
              type="button"
              onClick={() => markAllRead.mutate()}
              className="rounded-md text-xs font-medium text-primary hover:underline"
            >
              Mark all read
            </button>
          ) : null}
        </div>
        <ul className="max-h-80 overflow-y-auto">
          {isLoading ? (
            <li className="px-4 py-6 text-sm text-muted-foreground">Loading…</li>
          ) : recent.length === 0 ? (
            <li className="px-4 py-6 text-sm text-muted-foreground">
              You're all caught up. Updates, milestones and recommendations land here.
            </li>
          ) : (
            recent.map((n) => (
              <li key={n.id} className="border-b border-border/60 last:border-0">
                <div className={`px-4 py-3 ${n.read_at ? "" : "bg-primary/5"}`}>
                  <p className="text-sm font-medium text-ink">{n.title}</p>
                  {n.body ? (
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{n.body}</p>
                  ) : null}
                  <p className="mt-1 text-[0.7rem] text-muted-foreground">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </div>
              </li>
            ))
          )}
        </ul>
        <div className="border-t border-border px-4 py-3">
          <Link
            to="/notifications"
            className="rounded-md text-sm font-medium text-primary hover:underline"
          >
            Open notification center
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}