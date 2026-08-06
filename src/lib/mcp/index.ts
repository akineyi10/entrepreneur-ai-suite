import { auth, defineMcp } from "@lovable.dev/mcp-js";
import searchVaultAssets from "./tools/search-vault-assets";
import getVaultAsset from "./tools/get-vault-asset";
import listCollections from "./tools/list-collections";
import listNotes from "./tools/list-notes";
import createNote from "./tools/create-note";
import listFavorites from "./tools/list-favorites";
import saveAsset from "./tools/save-asset";

// The OAuth issuer must be the direct Supabase host; the project ref is the
// only value that survives publish unchanged and Vite inlines it at build time.
const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

type McpTools = Parameters<typeof defineMcp>[0]["tools"];

const tools = [
  searchVaultAssets,
  getVaultAsset,
  listCollections,
  listFavorites,
  saveAsset,
  listNotes,
  createNote,
] as unknown as McpTools;

export default defineMcp({
  name: "ai-business-hub-homepage",
  title: "AI Business Hub Homepage",
  version: "0.1.0",
  instructions:
    "Tools for AI Business Hub — the business operating system for entrepreneurs. Use search_vault_assets and get_vault_asset to find frameworks, worksheets, prompt packs, templates and diagrams in the Master Asset Vault, list_collections to browse curated systems, list_favorites and save_asset to manage the member's saved assets, and list_notes / create_note for their workspace notes. All tools act as the signed-in member.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools,
});