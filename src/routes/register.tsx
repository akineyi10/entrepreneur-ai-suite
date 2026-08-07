import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { track } from "@/lib/analytics";
import { AuthLayout } from "@/components/site/AuthCard";
import { AuthMethods } from "@/components/site/AuthMethods";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

const title = "Get Started Free — AI Business Hub™";
const description =
  "Create your AI Business Hub workspace and start using practical AI frameworks, prompts, worksheets, and templates.";

export const Route = createFileRoute("/register")({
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
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <AuthLayout
      title="Start free"
      subtitle="Set up your workspace and explore the frameworks, prompts, worksheets, and templates."
      submitLabel={pending ? "Creating your workspace…" : "Create your workspace"}
      pending={pending}
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/welcome`,
            data: { full_name: fullName },
          },
        });
        setPending(false);
        if (error) {
          toast.error("Could not create your account", { description: error.message });
          return;
        }
        track("sign_up", { method: "email" });
        if (data.session) {
          toast.success("Workspace created", { description: "Opening your dashboard." });
          void navigate({ to: "/welcome" });
          return;
        }
        toast.success("Check your inbox", {
          description: "Confirm your email address to finish creating your workspace.",
        });
      }}
      aside={<AuthMethods redirectPath="/welcome" />}
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" search={{ redirect: undefined }} className="rounded-md font-medium text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <div className="grid gap-2">
        <Label htmlFor="register-name">Full name</Label>
        <Input
          id="register-name"
          autoComplete="name"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="register-email">Email</Label>
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="register-password">Password</Label>
        <Input
          id="register-password"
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