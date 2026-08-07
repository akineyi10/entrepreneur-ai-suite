import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { track } from "@/lib/analytics";

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please add your name").max(100, "Keep your name under 100 characters"),
  email: z.string().trim().email("Enter a valid email address").max(255),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more so we can help")
    .max(2000, "Keep the message under 2000 characters"),
});

export type ContactInput = z.infer<typeof contactSchema>;

export async function sendContactMessage(input: ContactInput): Promise<void> {
  const parsed = contactSchema.parse(input);
  const { data: session } = await supabase.auth.getSession();
  const { error } = await supabase.from("contact_messages").insert({
    name: parsed.name,
    email: parsed.email.toLowerCase(),
    message: parsed.message,
    source: "contact-page",
    user_id: session.session?.user.id ?? null,
  });
  if (error) throw error;
  track("contact_message_sent", { source: "contact-page" });
}

export function useContactMessage() {
  return useMutation({ mutationFn: sendContactMessage });
}