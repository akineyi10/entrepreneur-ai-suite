import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { track } from "@/lib/analytics";

export interface LeadCapture {
  email: string;
  /** Where the lead came from: "newsletter", "free-kit", a lead-magnet slug, etc. */
  source: string;
  userId?: string | null;
}

/**
 * Persists a lead into the subscriber list. Duplicate email + source pairs
 * are treated as success so re-submitting never shows an error.
 */
export async function captureLead({ email, source, userId }: LeadCapture): Promise<void> {
  const { error } = await supabase
    .from("newsletter_subscribers")
    .insert({ email: email.trim().toLowerCase(), source, user_id: userId ?? null });

  // 23505 = unique violation (already subscribed with this source).
  if (error && error.code !== "23505") throw error;
  track("lead_capture", { source });
}

export function useLeadCapture() {
  return useMutation({ mutationFn: captureLead });
}
