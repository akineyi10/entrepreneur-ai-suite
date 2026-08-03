import { Link } from "@tanstack/react-router";
import { assets } from "@/data/assets";
import { businessSystems } from "@/data/systems";
import { recentlyViewed } from "@/data/workspace";
import { useFavorites } from "@/lib/favorites";
import { ProgressRing } from "./ProgressRing";

const COMPLETED_ASSETS = 7;

export function ProgressTracking() {
  const favorites = useFavorites();
  const started = businessSystems.filter((s) => s.progress > 0).length;

  const rings = [
    {
      label: "Systems started",
      value: Math.round((started / businessSystems.length) * 100),
      summary: `${started} of ${businessSystems.length}`,
    },
    {
      label: "Assets completed",
      value: Math.round((COMPLETED_ASSETS / assets.length) * 100),
      summary: `${COMPLETED_ASSETS} of ${assets.length}`,
    },
    {
      label: "Favorites",
      value: Math.min(100, Math.round((favorites.length / 10) * 100)),
      summary: `${favorites.length} saved`,
    },
    {
      label: "Recently viewed",
      value: Math.min(100, recentlyViewed.length * 25),
      summary: `${recentlyViewed.length} assets`,
    },
  ];

  return (
    <section
      aria-labelledby="progress-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <h2 id="progress-heading" className="text-lg font-semibold text-ink">
        Progress tracking
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Local demo progress — favorites come from this browser.
      </p>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {rings.map((r) => (
          <div key={r.label} className="flex flex-col items-center text-center">
            <ProgressRing value={r.value} size={104} stroke={9} label={r.label} />
            <p className="mt-3 text-sm font-semibold text-ink">{r.label}</p>
            <p className="text-xs text-muted-foreground">{r.summary}</p>
          </div>
        ))}
      </div>

      <ul className="mt-6 grid gap-2 sm:grid-cols-2">
        {recentlyViewed.map((id) => {
          const asset = assets.find((a) => a.id === id);
          if (!asset) return null;
          return (
            <li key={id}>
              <Link
                to="/vault/$assetId"
                params={{ assetId: id }}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm text-ink transition-colors hover:border-primary/40 hover:bg-muted/50"
              >
                <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.7rem] text-muted-foreground">
                  {asset.id}
                </span>
                <span className="truncate">{asset.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
