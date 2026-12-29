// Standard TanStack Start + Vite config (de-Lovable'd).
// Replicates what @lovable.dev/vite-tanstack-config composed internally:
//   - tailwindcss, vite-tsconfig-paths, tanstackStart, viteReact
//   - nitro (build-only) with the cloudflare-module preset, nodeCompat and
//     deployConfig enabled (generates wrangler config on build)
//   - "@" path alias, React/TanStack dedupe, entities alias workaround
//   - VITE_* env is exposed to the client by Vite natively.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load all env vars (including non-VITE_ server-only ones) into process.env
// for server routes. These are NOT exposed to the client bundle.
Object.assign(
  process.env,
  loadEnv(process.env["NODE_ENV"] ?? "development", process.cwd(), ""),
);

export default defineConfig(({ command }) => ({
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
      server: { entry: "server" },
      importProtection: {
        behavior: "error",
        client: {
          files: ["**/server/**"],
          specifiers: ["server-only"],
        },
      },
    }),
    ...(command === "build"
      ? [
          nitro({
            preset: "cloudflare-module",
            cloudflare: {
              nodeCompat: true,
              deployConfig: true,
              wrangler: {
                keep_vars: true,
                observability: {
                  logs: { enabled: true, invocation_logs: true, persist: true },
                  traces: { enabled: true, persist: true },
                },
                vars: {
                  SUPABASE_URL: "https://bsfwzcrwonzrhrjqrsnq.supabase.co",
                  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_U5CskhkdPCSHYHpWHYK1ng_bR-HiUM8",
                  AI_MODEL: "gemini-3.5-flash-lite",
                  EMAIL_FROM: "AI Business Hub <info@aibusinesshubhq.com>",
                },
              },
            },
          }),
        ]
      : []),
    react(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "entities/lib/decode.js": path.resolve(
        __dirname,
        "node_modules/entities/lib/decode.js",
      ),
      "entities/lib/encode.js": path.resolve(
        __dirname,
        "node_modules/entities/lib/encode.js",
      ),
      entities: path.resolve(__dirname, "node_modules/entities"),
    },
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@tanstack/react-query",
      "@tanstack/query-core",
    ],
  },
}));
