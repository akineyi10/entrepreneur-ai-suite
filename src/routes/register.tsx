import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { AuthLayout } from "@/components/site/AuthCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

  return (
    <AuthLayout
      title="Start free"
      subtitle="Set up your workspace and explore the frameworks, prompts, worksheets, and templates."
      submitLabel="Create demo workspace"
      onSubmit={(e) => {
        e.preventDefault();
        toast.success("Demo account", { description: "Opening the demo workspace." });
        void navigate({ to: "/dashboard" });
      }}
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="rounded-md font-medium text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <div className="grid gap-2">
        <Label htmlFor="register-name">Full name</Label>
        <Input id="register-name" autoComplete="name" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="register-email">Email</Label>
        <Input id="register-email" type="email" autoComplete="email" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="register-password">Password</Label>
        <Input id="register-password" type="password" autoComplete="new-password" required />
      </div>
    </AuthLayout>
  );
}