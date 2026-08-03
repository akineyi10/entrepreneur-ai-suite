import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const STALE = 60 * 1000;

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

async function count(table: string, apply?: (q: any) => any) {
  let query: any = supabase.from(table as never).select("*", { count: "exact", head: true });
  if (apply) query = apply(query);
  const { count: c, error } = await query;
  if (error) throw error;
  return c ?? 0;
}

export interface ExecutiveMetrics {
  users: number;
  active7: number;
  active30: number;
  newRegistrations7: number;
  products: number;
  publishedAssets: number;
  totalAssets: number;
  systems: number;
  downloads: number;
  orders: number;
  entitlements: number;
  collections: number;
}

export const executiveMetricsQuery = queryOptions({
  queryKey: ["admin", "executive-metrics"],
  staleTime: STALE,
  queryFn: async (): Promise<ExecutiveMetrics> => {
    const [
      users,
      newRegistrations7,
      products,
      publishedAssets,
      totalAssets,
      systems,
      downloads,
      orders,
      entitlements,
      collections,
    ] = await Promise.all([
      count("profiles"),
      count("profiles", (q) => q.gte("created_at", daysAgo(7))),
      count("products"),
      count("assets", (q) => q.eq("status", "Published")),
      count("assets"),
      count("business_systems"),
      count("downloads"),
      count("orders"),
      count("entitlements"),
      count("collections"),
    ]);

    const [active7rows, active30rows] = await Promise.all([
      supabase.from("user_progress").select("user_id").gte("updated_at", daysAgo(7)),
      supabase.from("user_progress").select("user_id").gte("updated_at", daysAgo(30)),
    ]);

    const uniq = (rows: { user_id: string }[] | null) =>
      new Set((rows ?? []).map((r) => r.user_id)).size;

    return {
      users,
      active7: uniq(active7rows.data),
      active30: uniq(active30rows.data),
      newRegistrations7,
      products,
      publishedAssets,
      totalAssets,
      systems,
      downloads,
      orders,
      entitlements,
      collections,
    };
  },
});

export interface SeriesPoint {
  day: string;
  value: number;
}

export function bucketByDay(dates: string[], days = 30): SeriesPoint[] {
  const buckets = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    buckets.set(d.toISOString().slice(0, 10), 0);
  }
  for (const raw of dates) {
    const key = raw.slice(0, 10);
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
  return [...buckets.entries()].map(([day, value]) => ({ day: day.slice(5), value }));
}

export const signupsSeriesQuery = queryOptions({
  queryKey: ["admin", "signups-series"],
  staleTime: STALE,
  queryFn: async (): Promise<SeriesPoint[]> => {
    const { data, error } = await supabase
      .from("profiles")
      .select("created_at")
      .gte("created_at", daysAgo(30));
    if (error) throw error;
    return bucketByDay((data ?? []).map((r) => r.created_at));
  },
});

export const downloadsSeriesQuery = queryOptions({
  queryKey: ["admin", "downloads-series"],
  staleTime: STALE,
  queryFn: async (): Promise<SeriesPoint[]> => {
    const { data, error } = await supabase
      .from("downloads")
      .select("downloaded_at")
      .gte("downloaded_at", daysAgo(30));
    if (error) throw error;
    return bucketByDay((data ?? []).map((r) => r.downloaded_at));
  },
});

export interface Breakdown {
  label: string;
  value: number;
}

export const assetStatusBreakdownQuery = queryOptions({
  queryKey: ["admin", "asset-status-breakdown"],
  staleTime: STALE,
  queryFn: async (): Promise<{ status: Breakdown[]; type: Breakdown[]; category: Breakdown[] }> => {
    const { data, error } = await supabase.from("assets").select("status,type,category,updated_at");
    if (error) throw error;
    const tally = (key: "status" | "type" | "category") => {
      const map = new Map<string, number>();
      for (const row of data ?? []) {
        const k = (row as Record<string, string>)[key] ?? "Unknown";
        map.set(k, (map.get(k) ?? 0) + 1);
      }
      return [...map.entries()]
        .map(([label, value]) => ({ label, value }))
        .sort((a, b) => b.value - a.value);
    };
    return { status: tally("status"), type: tally("type"), category: tally("category") };
  },
});

export const productPerformanceQuery = queryOptions({
  queryKey: ["admin", "product-performance"],
  staleTime: STALE,
  queryFn: async () => {
    const [products, entitlements, downloads, orders] = await Promise.all([
      supabase.from("products").select("slug,title,access_type,version"),
      supabase.from("entitlements").select("product_slug"),
      supabase.from("downloads").select("product_slug"),
      supabase.from("orders").select("product_slug,status"),
    ]);
    if (products.error) throw products.error;
    const tally = (rows: { product_slug: string | null }[] | null) => {
      const map = new Map<string, number>();
      for (const r of rows ?? []) if (r.product_slug) map.set(r.product_slug, (map.get(r.product_slug) ?? 0) + 1);
      return map;
    };
    const ent = tally(entitlements.data);
    const dl = tally(downloads.data);
    const ord = tally(orders.data);
    return (products.data ?? []).map((p) => ({
      slug: p.slug,
      title: p.title,
      accessType: p.access_type,
      version: p.version,
      owners: ent.get(p.slug) ?? 0,
      downloads: dl.get(p.slug) ?? 0,
      orders: ord.get(p.slug) ?? 0,
    }));
  },
});

export const assetEngagementQuery = queryOptions({
  queryKey: ["admin", "asset-engagement"],
  staleTime: STALE,
  queryFn: async () => {
    const [assets, favorites, downloads, views] = await Promise.all([
      supabase.from("assets").select("id,title,type,status,version"),
      supabase.from("favorites").select("asset_id"),
      supabase.from("downloads").select("asset_id"),
      supabase.from("recently_viewed").select("asset_id"),
    ]);
    if (assets.error) throw assets.error;
    const tally = (rows: { asset_id: string | null }[] | null) => {
      const map = new Map<string, number>();
      for (const r of rows ?? []) if (r.asset_id) map.set(r.asset_id, (map.get(r.asset_id) ?? 0) + 1);
      return map;
    };
    const fav = tally(favorites.data);
    const dl = tally(downloads.data);
    const vw = tally(views.data);
    return (assets.data ?? [])
      .map((a) => ({
        id: a.id,
        title: a.title,
        type: a.type,
        status: a.status,
        version: a.version,
        favorites: fav.get(a.id) ?? 0,
        downloads: dl.get(a.id) ?? 0,
        views: vw.get(a.id) ?? 0,
        score: (fav.get(a.id) ?? 0) * 3 + (dl.get(a.id) ?? 0) * 2 + (vw.get(a.id) ?? 0),
      }))
      .sort((a, b) => b.score - a.score);
  },
});

export const userEngagementQuery = queryOptions({
  queryKey: ["admin", "user-engagement"],
  staleTime: STALE,
  queryFn: async () => {
    const [profiles, progress, goals, notes] = await Promise.all([
      supabase.from("profiles").select("id,full_name,email,business_stage,created_at"),
      supabase.from("user_progress").select("user_id,status,updated_at"),
      supabase.from("user_goals").select("user_id,selected"),
      supabase.from("notes").select("user_id"),
    ]);
    if (profiles.error) throw profiles.error;
    const stages = new Map<string, number>();
    for (const p of profiles.data ?? [])
      stages.set(p.business_stage ?? "Unspecified", (stages.get(p.business_stage ?? "Unspecified") ?? 0) + 1);
    const completed = (progress.data ?? []).filter((r) => r.status === "complete").length;
    return {
      profiles: profiles.data ?? [],
      stageBreakdown: [...stages.entries()].map(([label, value]) => ({ label, value })),
      progressRecords: progress.data?.length ?? 0,
      completedRecords: completed,
      goalsSelected: (goals.data ?? []).filter((g) => g.selected).length,
      notes: notes.data?.length ?? 0,
    };
  },
});

export const publishingActivityQuery = queryOptions({
  queryKey: ["admin", "publishing-activity"],
  staleTime: STALE,
  queryFn: async () => {
    const [versions, releases] = await Promise.all([
      supabase
        .from("asset_versions")
        .select("asset_id,version,released_on,change_summary,author_label")
        .order("released_on", { ascending: false })
        .limit(25),
      supabase
        .from("product_releases")
        .select("product_slug,version,released_on,notes")
        .order("released_on", { ascending: false }),
    ]);
    if (versions.error) throw versions.error;
    if (releases.error) throw releases.error;
    return { versions: versions.data ?? [], releases: releases.data ?? [] };
  },
});