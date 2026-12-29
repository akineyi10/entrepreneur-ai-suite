import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { resourceArticles, resourceCategories, categorySlug } from "@/data/resources";

const BASE_URL = "https://www.aibusinesshubcom.com";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const STATIC_ENTRIES: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/store", changefreq: "weekly", priority: "0.9" },
  { path: "/products", changefreq: "weekly", priority: "0.8" },
  { path: "/library", changefreq: "weekly", priority: "0.8" },
  { path: "/business-systems", changefreq: "weekly", priority: "0.8" },
  { path: "/ai-defense", changefreq: "monthly", priority: "0.7" },
  { path: "/responsible-ai", changefreq: "monthly", priority: "0.6" },
  { path: "/resources", changefreq: "weekly", priority: "0.8" },
  { path: "/free-kit", changefreq: "monthly", priority: "0.7" },
  { path: "/prompt-pack", changefreq: "monthly", priority: "0.7" },
  { path: "/vision-worksheet", changefreq: "monthly", priority: "0.7" },
  { path: "/newsletter", changefreq: "monthly", priority: "0.6" },
  { path: "/about", changefreq: "monthly", priority: "0.6" },
  { path: "/contact", changefreq: "monthly", priority: "0.5" },
  { path: "/login", changefreq: "yearly", priority: "0.3" },
  { path: "/register", changefreq: "yearly", priority: "0.3" },
];

async function productPaths(): Promise<SitemapEntry[]> {
  try {
    const url = process.env['VITE_SUPABASE_URL'];
    const key = process.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
    if (!url || !key) return [];
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await supabase
      .from("products")
      .select("slug")
      .eq("is_active", true)
      .order("sort_order");
    if (error || !data) return [];
    return data.map((row) => ({
      path: `/store/${row.slug}`,
      changefreq: "weekly" as const,
      priority: "0.8",
    }));
  } catch {
    return [];
  }
}

async function assetPaths(): Promise<SitemapEntry[]> {
  try {
    const url = process.env['VITE_SUPABASE_URL'] ?? process.env['SUPABASE_URL'];
    const key = process.env['VITE_SUPABASE_PUBLISHABLE_KEY'] ?? process.env['SUPABASE_PUBLISHABLE_KEY'];
    if (!url || !key) return [];
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const entries: SitemapEntry[] = [];
    const PAGE = 1000;
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await supabase
        .from("assets")
        .select("id")
        .eq("status", "Published")
        .order("id")
        .range(from, from + PAGE - 1);
      if (error || !data) break;
      entries.push(
        ...data.map((row) => ({
          path: `/library/${row.id}`,
          changefreq: "monthly" as const,
          priority: "0.6",
        })),
      );
      if (data.length < PAGE) break;
    }
    return entries;
  } catch {
    return [];
  }
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const resourceEntries: SitemapEntry[] = [
          ...resourceArticles.map((a) => ({
            path: `/resources/${a.slug}`,
            changefreq: "monthly" as const,
            priority: "0.7",
          })),
          ...resourceCategories.map((c) => ({
            path: `/resources/category/${categorySlug(c)}`,
            changefreq: "monthly" as const,
            priority: "0.6",
          })),
        ];
        const entries = [
          ...STATIC_ENTRIES,
          ...resourceEntries,
          ...(await productPaths()),
          ...(await assetPaths()),
        ];

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});