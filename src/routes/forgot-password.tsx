import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { AuthLayout } from "@/components/site/AuthCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

const title = "Reset Your Password — AI Business Hub™";
const description =
  "Request a password reset link for your AI Business Hub member workspace account.";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="We'll email you a secure link to choose a new password."
      submitLabel={pending ? "Sending link…" : "Email me a reset link"}
      pending={pending}
      note={
        sent
          ? "If an account exists for that address, a reset link is on its way. The link opens a page where you can set a new password."
          : undefined
      }
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        setPending(false);
        if (error) {
          toast.error("Could not send the reset link", { description: error.message });
          return;
        }
        setSent(true);
        toast.success("Reset link sent", { description: "Check your inbox for the next step." });
      }}
      footer={
        <>
          Remembered it?{" "}
          <Link to="/login" search={{ redirect: undefined }} className="rounded-md font-medium text-primary hover:underline">
            Back to sign in
          </Link>
        </>
      }
    >
      <div className="grid gap-2">
        <Label htmlFor="forgot-email">Email</Label>
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
    </AuthLayout>
  );
}