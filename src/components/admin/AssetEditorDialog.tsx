import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ASSET_STATUSES,
  ASSET_TYPES,
  type Asset,
  type AssetDifficulty,
  type AssetStatus,
  type AssetType,
} from "@/data/assets";
import { DIFFICULTIES, difficultyOf, estimatedMinutes } from "@/data/asset-meta";
import { useUpsertAsset, type AssetWrite } from "@/lib/queries/asset-admin";
import { slugify } from "@/lib/content/import-templates";

function blank(): AssetWrite {
  return {
    id: "",
    slug: "",
    title: "",
    subtitle: "",
    type: "Framework",
    category: "",
    version: "0.1",
    status: "Draft",
    tags: [],
    summary: "",
    purpose: "",
    why_it_matters: "",
    when_to_use: "",
    steps: [],
    ai_prompt: "",
    example: "",
    mistakes: [],
    related: [],
    difficulty: "Beginner",
    estimated_minutes: 20,
    featured: false,
    download_url: null,
    sort_order: 0,
  };
}

function fromAsset(asset: Asset): AssetWrite {
  return {
    ...blank(),
    id: asset.id,
    slug: slugify(`${asset.title} ${asset.id}`),
    title: asset.title,
    subtitle: asset.subtitle,
    type: asset.type,
    category: asset.category,
    version: asset.version,
    status: asset.status,
    tags: asset.tags,
    summary: asset.summary,
    purpose: asset.purpose,
    why_it_matters: asset.whyItMatters,
    when_to_use: asset.whenToUse,
    related: asset.related,
    difficulty: difficultyOf(asset),
    estimated_minutes: estimatedMinutes(asset),
    featured: asset.featured ?? false,
    download_url: asset.downloadUrl ?? null,
    sort_order: asset.sortOrder ?? 0,
  };
}

const list = (value: string) =>
  value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

/**
 * Create / edit dialog for a single asset record. Premium body content
 * (steps, prompt, example, mistakes) is authored through bulk import, so the
 * form focuses on the structured metadata that powers the vault.
 */
export function AssetEditorDialog({
  open,
  asset,
  categories,
  onOpenChange,
}: {
  open: boolean;
  asset: Asset | null;
  categories: string[];
  onOpenChange: (open: boolean) => void;
}) {
  const upsert = useUpsertAsset();
  const [form, setForm] = useState<AssetWrite>(blank);

  useEffect(() => {
    if (open) setForm(asset ? fromAsset(asset) : blank());
  }, [open, asset]);

  const set = <K extends keyof AssetWrite>(key: K, value: AssetWrite[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const save = () => {
    if (!form.id.trim() || !form.title.trim() || !form.category.trim()) {
      toast.error("ID, title, and category are required");
      return;
    }
    upsert.mutate(
      {
        ...form,
        id: form.id.trim().toUpperCase(),
        slug: form.slug.trim() || slugify(`${form.title} ${form.id}`),
      },
      {
        onSuccess: () => {
          toast.success(asset ? `${form.id} updated` : `${form.id} created`);
          onOpenChange(false);
        },
        onError: (e) => toast.error("Save failed", { description: (e as Error).message }),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{asset ? `Edit ${asset.id}` : "New asset"}</DialogTitle>
          <DialogDescription>
            Structured metadata for the Master Asset Vault. Records can be created now and
            populated with full content later.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="ae-id">Asset ID</Label>
            <Input
              id="ae-id"
              value={form.id}
              disabled={Boolean(asset)}
              onChange={(e) => set("id", e.target.value)}
              placeholder="F-026"
              className="mt-1 rounded-xl font-mono"
            />
          </div>
          <div>
            <Label htmlFor="ae-version">Version</Label>
            <Input
              id="ae-version"
              value={form.version}
              onChange={(e) => set("version", e.target.value)}
              className="mt-1 rounded-xl"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="ae-title">Title</Label>
            <Input
              id="ae-title"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              className="mt-1 rounded-xl"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="ae-subtitle">Subtitle</Label>
            <Input
              id="ae-subtitle"
              value={form.subtitle}
              onChange={(e) => set("subtitle", e.target.value)}
              className="mt-1 rounded-xl"
            />
          </div>
          <div>
            <Label htmlFor="ae-type">Type</Label>
            <select
              id="ae-type"
              value={form.type}
              onChange={(e) => set("type", e.target.value as AssetType)}
              className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
            >
              {ASSET_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="ae-category">Category</Label>
            <Input
              id="ae-category"
              list="ae-category-options"
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
              className="mt-1 rounded-xl"
            />
            <datalist id="ae-category-options">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <Label htmlFor="ae-status">Status</Label>
            <select
              id="ae-status"
              value={form.status}
              onChange={(e) => set("status", e.target.value as AssetStatus)}
              className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
            >
              {ASSET_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="ae-difficulty">Difficulty</Label>
            <select
              id="ae-difficulty"
              value={form.difficulty}
              onChange={(e) => set("difficulty", e.target.value as AssetDifficulty)}
              className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="ae-minutes">Estimated minutes</Label>
            <Input
              id="ae-minutes"
              type="number"
              min={1}
              value={form.estimated_minutes}
              onChange={(e) => set("estimated_minutes", Number(e.target.value) || 0)}
              className="mt-1 rounded-xl"
            />
          </div>
          <div>
            <Label htmlFor="ae-sort">Sort order</Label>
            <Input
              id="ae-sort"
              type="number"
              value={form.sort_order}
              onChange={(e) => set("sort_order", Number(e.target.value) || 0)}
              className="mt-1 rounded-xl"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="ae-tags">Tags (comma separated)</Label>
            <Input
              id="ae-tags"
              value={form.tags.join(", ")}
              onChange={(e) => set("tags", list(e.target.value))}
              className="mt-1 rounded-xl"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="ae-related">Related asset IDs (comma separated)</Label>
            <Input
              id="ae-related"
              value={form.related.join(", ")}
              onChange={(e) => set("related", list(e.target.value).map((v) => v.toUpperCase()))}
              className="mt-1 rounded-xl font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="ae-download">Download URL (optional)</Label>
            <Input
              id="ae-download"
              value={form.download_url ?? ""}
              onChange={(e) => set("download_url", e.target.value.trim() || null)}
              className="mt-1 rounded-xl"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="ae-summary">Summary</Label>
            <Textarea
              id="ae-summary"
              rows={3}
              value={form.summary}
              onChange={(e) => set("summary", e.target.value)}
              className="mt-1 rounded-xl"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="ae-purpose">Purpose</Label>
            <Textarea
              id="ae-purpose"
              rows={2}
              value={form.purpose}
              onChange={(e) => set("purpose", e.target.value)}
              className="mt-1 rounded-xl"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => set("featured", e.target.checked)}
                className="size-4 rounded border-border"
              />
              Feature this asset across the hub
            </label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" className="rounded-xl" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="rounded-xl" disabled={upsert.isPending} onClick={save}>
            {upsert.isPending ? "Saving…" : "Save asset"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}