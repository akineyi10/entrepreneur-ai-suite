import { useState } from "react";
import { Download, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Asset } from "@/data/assets";
import { track } from "@/lib/analytics";
import { downloadFilesFor } from "@/lib/content/asset-experience";
import { buildAssetFile } from "@/utils/downloads.functions";

/** Download centre with file metadata and a graceful placeholder. */
export async function downloadAssetFile(asset: Asset) {
  const result = await buildAssetFile({ data: { assetId: asset.id } });
  if (!result.ok) {
    toast.error("Download unavailable", { description: result.reason });
    return false;
  }
  const blob = new Blob([result.content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = result.filename;
  link.click();
  URL.revokeObjectURL(url);
  track("asset_download", { asset_id: asset.id, format: "MD" });
  return true;
}

export function DownloadCenter({ asset }: { asset: Asset }) {
  const files = downloadFilesFor(asset);
  const [pending, setPending] = useState(false);

  async function downloadMarkdown() {
    setPending(true);
    try {
      await downloadAssetFile(asset);
    } catch {
      toast.error("Download failed", { description: "Please try again in a moment." });
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      aria-labelledby="download-center-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <h2 id="download-center-heading" className="text-lg font-semibold text-ink">
        Download center
      </h2>
      <ul className="mt-4 space-y-3">
        <li>
          <button
            type="button"
            onClick={() => void downloadMarkdown()}
            disabled={pending}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-border px-4 py-3 text-left transition-colors hover:border-primary/40 hover:bg-muted/50 disabled:opacity-60"
          >
            {pending ? (
              <Loader2 className="size-4 shrink-0 animate-spin text-primary motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <FileText className="size-4 shrink-0 text-primary" aria-hidden="true" />
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-ink">
                {asset.title} (Markdown)
              </span>
              <span className="block text-xs text-muted-foreground">
                MD · full working copy · v{asset.version}
              </span>
            </span>
          </button>
        </li>
        {files.map((file) =>
          file.url ? (
            <li key={file.label}>
              <a
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  track("asset_download", { asset_id: asset.id, format: file.format })
                }
                className="flex min-h-11 items-center gap-3 rounded-xl border border-border px-4 py-3 transition-colors hover:border-primary/40 hover:bg-muted/50"
              >
                <Download className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{file.label}</span>
                  <span className="block text-xs text-muted-foreground">
                    {file.format} · {file.sizeLabel} · v{asset.version}
                  </span>
                </span>
              </a>
            </li>
          ) : (
            <li key={file.label} className="sr-only">
              {file.format} file not attached
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
