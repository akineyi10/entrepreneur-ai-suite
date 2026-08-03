import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { AuthLayout } from "@/components/site/AuthCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const title = "Sign In — AI Business Hub™";
const description =
  "Sign in to the AI Business Hub member workspace to reach your dashboard and the Master Asset Vault.";

export const Route = createFileRoute("/login")({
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

function LoginPage() {
  const navigate = useNavigate();

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to reach your dashboard and the Master Asset Vault."
      submitLabel="Sign in to the demo workspace"
      onSubmit={(e) => {
        e.preventDefault();
        toast.success("Demo sign-in", { description: "Opening the demo workspace." });
        void navigate({ to: "/dashboard" });
      }}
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
        <Input id="login-email" type="email" autoComplete="email" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="login-password">Password</Label>
        <Input id="login-password" type="password" autoComplete="current-password" required />
      </div>
    </AuthLayout>
  );
}