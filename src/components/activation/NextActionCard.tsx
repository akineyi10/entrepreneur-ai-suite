import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { assets } from "@/data/assets";
import type { MilestoneRecord } from "@/lib/activation/use-activation";

/**
 * "Your next action" — the single dominant recommendation.
 * Rendered on the dashboard and at the top of the roadmap.
 */
export function NextActionCard({
  milestone,
  position,
  total,
  compact = false,
}: {
  milestone: MilestoneRecord;
  position: number;
  total: number;
  compact?: boolean;
}) {
  const supporting = milestone.asset_ids
    .map((id) => assets.find((a) => a.id === id))
    .filter((a): a is (typeof assets)[number] => Boolean(a));

  return (
    <section aria-labelledby="next-action-heading" className="bg-ink p-7 shadow-soft">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky">
        Your next action · Step {position} of {total}
      </p>
      <h2 id="next-action-heading" className="mt-3 text-2xl font-semibold text-background">
        {milestone.title}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-background/75">
        {milestone.why_it_matters || milestone.description}
      </p>
      <p className="mt-4 flex items-center gap-2 text-xs text-background/70">
        <Clock className="size-3.5" aria-hidden="true" />
        Estimated time: {milestone.estimated_minutes} minutes
      </p>

      {!compact && supporting.length > 0 ? (
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-background/60">
            You'll use
          </p>
          <ul className="mt-2 space-y-1 text-sm text-background/80">
            {supporting.map((asset) => (
              <li key={asset.id}>
                {asset.title} <span className="text-background/50">· {asset.type}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <Button asChild variant="secondary" className="mt-6">
        <Link to="/roadmap/$milestoneId" params={{ milestoneId: milestone.id }}>
          {milestone.status === "in_progress" ? "Continue this step" : "Start this step"}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </Button>
    </section>
  );
}
