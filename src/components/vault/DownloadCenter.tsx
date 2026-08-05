import { Download, FileWarning } from "lucide-react";
import { toast } from "sonner";
import type { Asset } from "@/data/assets";
import { track } from "@/lib/analytics";
import { downloadFilesFor } from "@/lib/content/asset-experience";

/** Download centre with file metadata and a graceful placeholder. */
export function DownloadCenter({ asset }: { asset: Asset }) {
  const files = downloadFilesFor(asset);

  return (
    <section
      aria-labelledby="download-center-heading"
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <h2 id="download-center-heading" className="text-lg font-semibold text-ink">
        Download center
      </h2>
      <ul className="mt-4 space-y-3">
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
            <li
              key={file.label}
              className="flex items-start gap-3 rounded-xl border border-dashed border-border px-4 py-3"
            >
              <FileWarning className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-ink">{file.format} file coming soon</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  This asset is fully usable on this page. Use the request below and we will notify
                  you when the {file.format} file is attached.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    track("asset_download", { asset_id: asset.id, format: file.format, state: "requested" });
                    toast.success("Request noted", {
                      description: "We will email you when this file is published.",
                    });
                  }}
                  className="mt-3 inline-flex min-h-11 items-center rounded-xl border border-border px-3 text-sm font-medium text-primary hover:border-primary/40"
                >
                  Notify me when ready
                </button>
              </div>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
