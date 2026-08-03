import type { AssetStatus } from "@/data/assets";
import { cn } from "@/lib/utils";

const tone: Record<AssetStatus, string> = {
  Draft: "bg-muted text-muted-foreground",
  "In Review": "bg-sky/15 text-sky",
  Approved: "bg-primary/10 text-primary",
  Published: "bg-success/12 text-success",
  Archived: "bg-muted text-muted-foreground line-through",
};

export function StatusBadge({
  status,
  className,
}: {
  status: AssetStatus | string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 text-[0.7rem] font-medium",
        tone[status as AssetStatus] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      {status}
    </span>
  );
}