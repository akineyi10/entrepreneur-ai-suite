import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { AuthLayout } from "@/components/site/AuthCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

const title = "Choose a New Password — AI Business Hub™";
const description = "Set a new password for your AI Business Hub member workspace account.";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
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
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle="Open this page from the reset email, then set the password you want to use."
      submitLabel={pending ? "Saving…" : "Save new password"}
      pending={pending}
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        const { error } = await supabase.auth.updateUser({ password });
        setPending(false);
        if (error) {
          toast.error("Could not update your password", { description: error.message });
          return;
        }
        toast.success("Password updated", { description: "You're signed in with your new password." });
        void navigate({ to: "/dashboard" });
      }}
      footer={
        <>
          Need a new link?{" "}
          <Link
            to="/forgot-password"
            className="rounded-md font-medium text-primary hover:underline"
          >
            Request another
          </Link>
        </>
      }
    >
      <div className="grid gap-2">
        <Label htmlFor="new-password">New password</Label>
        <Input
          id="new-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
    </AuthLayout>
  );
}