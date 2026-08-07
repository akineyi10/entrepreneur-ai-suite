import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { track } from "@/lib/analytics";
import { AuthLayout } from "@/components/site/AuthCard";
import { AuthMethods } from "@/components/site/AuthMethods";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

const title = "Sign In — AI Business Hub™";
const description =
  "Sign in to the AI Business Hub member workspace to reach your dashboard and the Master Asset Vault.";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string | undefined } => ({
    redirect: typeof search["redirect"] === "string" ? (search["redirect"] as string) : undefined,
  }),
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
  component: LoginPage,
});

function safePath(value: string | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

function LoginPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to reach your dashboard and the Master Asset Vault."
      submitLabel={pending ? "Signing in…" : "Sign in to your workspace"}
      pending={pending}
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        setPending(false);
        if (error) {
          toast.error("Could not sign in", { description: error.message });
          return;
        }
        track("sign_in", { method: "email" });
        toast.success("Signed in", { description: "Opening your workspace." });
        void navigate({ to: safePath(search.redirect) });
      }}
      aside={
        <>
          <p className="mt-5 text-sm">
            <Link
              to="/forgot-password"
              className="rounded-md font-medium text-primary hover:underline"
            >
              Forgot your password?
            </Link>
          </p>
          <AuthMethods redirectPath={safePath(search.redirect)} />
        </>
      }
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="rounded-md font-medium text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <div className="grid gap-2">
        <Label htmlFor="login-email">Email</Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="login-password">Password</Label>
        <Input
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
    </AuthLayout>
  );
}