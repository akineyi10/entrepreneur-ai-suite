import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { experienceLevels, memberRoles, notificationCategories, primaryGoals } from "@/data/success";
import { useAuth } from "@/hooks/use-auth";
import { useProfileMutation, type ProfilePatch } from "@/lib/queries/success";

const title = "Preferences — AI Business Hub™";
const description =
  "Update your profile, goal, learning pace, theme and which notifications you want to receive.";

export const Route = createFileRoute("/_authenticated/settings/profile")({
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
  component: PreferencesPage,
});

const schema = z.object({
  full_name: z.string().trim().max(120, "Keep your name under 120 characters"),
  business_name: z.string().trim().max(120, "Keep the business name under 120 characters"),
  industry: z.string().trim().max(80, "Keep the industry under 80 characters"),
});

const PACES = [
  { id: "relaxed", label: "Relaxed" },
  { id: "steady", label: "Steady" },
  { id: "intense", label: "Intense" },
];
const THEMES = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

const NOTIFY_KEYS: Record<string, keyof ProfilePatch> = {
  product_update: "notify_product_updates",
  new_asset: "notify_new_assets",
  milestone: "notify_milestones",
  achievement: "notify_achievements",
  recommendation: "notify_recommendations",
};

function PreferencesPage() {
  const { profile } = useAuth();
  const updateProfile = useProfileMutation();
  const [form, setForm] = useState<ProfilePatch>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!profile) return;
    setForm({
      full_name: profile.full_name ?? "",
      business_name: profile.business_name ?? "",
      industry: profile.industry ?? "",
      role_label: profile.role_label ?? null,
      primary_goal: profile.primary_goal ?? null,
      experience_level: profile.experience_level ?? null,
      learning_pace: profile.learning_pace ?? "steady",
      theme: profile.theme ?? "system",
      marketing_emails: profile.marketing_emails ?? false,
      weekly_review_emails: profile.weekly_review_emails ?? true,
      notify_product_updates: profile.notify_product_updates ?? true,
      notify_new_assets: profile.notify_new_assets ?? true,
      notify_milestones: profile.notify_milestones ?? true,
      notify_achievements: profile.notify_achievements ?? true,
      notify_recommendations: profile.notify_recommendations ?? true,
    });
  }, [profile]);

  const set = <K extends keyof ProfilePatch>(key: K, value: ProfilePatch[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const onSave = async () => {
    const parsed = schema.safeParse({
      full_name: form.full_name ?? "",
      business_name: form.business_name ?? "",
      industry: form.industry ?? "",
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    try {
      await updateProfile.mutateAsync({ ...form, ...parsed.data });
      toast.success("Preferences saved");
    } catch {
      toast.error("We couldn't save your preferences. Please try again.");
    }
  };

  const chipRow = (
    label: string,
    options: { id: string; title?: string; label?: string }[],
    key: keyof ProfilePatch,
  ) => (
    <div className="space-y-2">
      <p className="text-sm font-medium text-ink">{label}</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        {options.map((o) => {
          const active = form[key] === o.id;
          return (
            <Button
              key={o.id}
              type="button"
              size="sm"
              variant={active ? "default" : "outline"}
              className="rounded-xl"
              aria-pressed={active}
              onClick={() => set(key, o.id as never)}
            >
              {o.title ?? o.label}
            </Button>
          );
        })}
      </div>
    </div>
  );

  return (
    <AppShell
      title="Preferences"
      description="Your profile, personalisation and notification settings."
      actions={
        <Button className="rounded-xl" onClick={() => void onSave()} disabled={updateProfile.isPending}>
          <Save className="size-4" aria-hidden="true" />
          {updateProfile.isPending ? "Saving…" : "Save changes"}
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="profile-heading"
          className="rounded-2xl border border-border bg-background p-6 shadow-soft"
        >
          <h2 id="profile-heading" className="font-display text-lg font-semibold text-ink">
            Business profile
          </h2>
          <div className="mt-4 space-y-4">
            {(
              [
                { id: "full_name", label: "Your name" },
                { id: "business_name", label: "Business name" },
                { id: "industry", label: "Industry" },
              ] as const
            ).map((field) => (
              <div key={field.id} className="space-y-2">
                <Label htmlFor={field.id}>{field.label}</Label>
                <Input
                  id={field.id}
                  value={(form[field.id] as string) ?? ""}
                  onChange={(e) => set(field.id, e.target.value)}
                  aria-invalid={Boolean(errors[field.id])}
                  aria-describedby={errors[field.id] ? `${field.id}-error` : undefined}
                />
                {errors[field.id] ? (
                  <p id={`${field.id}-error`} role="alert" className="text-sm text-destructive">
                    {errors[field.id]}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="personalisation-heading"
          className="space-y-5 rounded-2xl border border-border bg-background p-6 shadow-soft"
        >
          <h2 id="personalisation-heading" className="font-display text-lg font-semibold text-ink">
            Personalisation
          </h2>
          {chipRow("Your role", memberRoles, "role_label")}
          {chipRow("Primary goal", primaryGoals, "primary_goal")}
          {chipRow("Experience level", experienceLevels, "experience_level")}
          {chipRow("Learning pace", PACES, "learning_pace")}
          {chipRow("Theme", THEMES, "theme")}
        </section>

        <section
          aria-labelledby="notify-heading"
          className="rounded-2xl border border-border bg-background p-6 shadow-soft lg:col-span-2"
        >
          <h2 id="notify-heading" className="font-display text-lg font-semibold text-ink">
            Notifications & email
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {notificationCategories.map((c) => {
              const key = NOTIFY_KEYS[c.id]!;
              return (
                <li
                  key={c.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-border px-4 py-3"
                >
                  <Label htmlFor={`notify-${c.id}`} className="text-sm font-medium text-ink">
                    {c.label}
                  </Label>
                  <Switch
                    id={`notify-${c.id}`}
                    checked={Boolean(form[key])}
                    onCheckedChange={(v) => set(key, v as never)}
                  />
                </li>
              );
            })}
            <li className="flex items-center justify-between gap-4 rounded-xl border border-border px-4 py-3">
              <Label htmlFor="weekly-review-emails" className="text-sm font-medium text-ink">
                Weekly review email
              </Label>
              <Switch
                id="weekly-review-emails"
                checked={Boolean(form.weekly_review_emails)}
                onCheckedChange={(v) => set("weekly_review_emails", v)}
              />
            </li>
            <li className="flex items-center justify-between gap-4 rounded-xl border border-border px-4 py-3">
              <Label htmlFor="marketing-emails" className="text-sm font-medium text-ink">
                Product news & offers
              </Label>
              <Switch
                id="marketing-emails"
                checked={Boolean(form.marketing_emails)}
                onCheckedChange={(v) => set("marketing_emails", v)}
              />
            </li>
          </ul>
        </section>
      </div>
    </AppShell>
  );
}