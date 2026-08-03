import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

const FIELDS = [
  { key: "business_name", label: "Business name", placeholder: "Add your business name" },
  { key: "industry", label: "Industry", placeholder: "e.g. Consulting" },
  { key: "business_stage", label: "Business stage", placeholder: "e.g. Launching" },
  { key: "primary_goal", label: "Primary goal", placeholder: "e.g. First 10 customers" },
] as const;

type FieldKey = (typeof FIELDS)[number]["key"];

export function BusinessSnapshot() {
  const { profile, userId } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<FieldKey, string>>({
    business_name: "",
    industry: "",
    business_stage: "",
    primary_goal: "",
  });

  useEffect(() => {
    setDraft({
      business_name: profile?.business_name ?? "",
      industry: profile?.industry ?? "",
      business_stage: profile?.business_stage ?? "",
      primary_goal: profile?.primary_goal ?? "",
    });
  }, [profile]);

  const save = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("You need to be signed in.");
      const { error } = await supabase.from("profiles").update(draft).eq("id", userId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Business snapshot updated");
      setEditing(false);
      void queryClient.invalidateQueries({ queryKey: ["profile", userId] });
    },
    onError: (e: Error) => toast.error("Could not save", { description: e.message }),
  });

  return (
    <section
      aria-labelledby="snapshot-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Building2 className="size-4.5" aria-hidden="true" />
          </span>
          <h2 id="snapshot-heading" className="text-lg font-semibold text-ink">
            Business snapshot
          </h2>
        </div>
        {!editing && (
          <Button variant="outline" className="rounded-xl" onClick={() => setEditing(true)}>
            Edit snapshot
          </Button>
        )}
      </div>

      {editing ? (
        <form
          className="mt-5 grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
        >
          {FIELDS.map((f) => (
            <div key={f.key} className="space-y-1.5">
              <Label htmlFor={`snapshot-${f.key}`}>{f.label}</Label>
              <Input
                id={`snapshot-${f.key}`}
                value={draft[f.key]}
                placeholder={f.placeholder}
                onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
              />
            </div>
          ))}
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" className="rounded-xl" disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save snapshot"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="rounded-xl"
              onClick={() => setEditing(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <div key={f.key} className="rounded-xl border border-border p-4">
              <dt className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                {f.label}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">
                {draft[f.key] || <span className="text-muted-foreground">Not set yet</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
