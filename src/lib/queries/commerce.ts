import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { type AccessType } from "@/lib/commerce/payments";
import { claimFreeProduct } from "@/utils/commerce.functions";
import { QUERY_TIMEOUT_MS, withTimeout } from "@/lib/queries/timeout";

export interface ProductFaq {
  q: string;
  a: string;
}

export interface Product {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  overview: string;
  category: string;
  version: string;
  accessType: AccessType;
  priceLabel: string;
  priceId: string | null;
  priceCents: number | null;
  coverAccent: string;
  highlights: string[];
  faqs: ProductFaq[];
  collectionSlug: string | null;
  assetIds: string[];
  productType: "one_time" | "subscription" | "bundle";
  recurringInterval: string | null;
  bundleProductSlugs: string[];
  /** Storefront visibility flag. Optional: undefined means active (shown). */
  is_active?: boolean;
}

export interface ProductRelease {
  version: string;
  releasedOn: string;
  notes: string;
}

export interface Entitlement {
  product_slug: string;
  source: string;
  status: string;
  acquired_version: string;
  created_at: string;
}

export interface Order {
  id: string;
  product_slug: string;
  order_ref: string;
  amount_label: string;
  status: string;
  provider: string;
  license_key: string;
  invoice_url: string | null;
  created_at: string;
  promotion_code: string | null;
  discount_cents: number | null;
  discount_percent: number | null;
  subtotal_cents: number | null;
  payment_intent_id: string | null;
}

export interface DownloadRecord {
  asset_id: string;
  product_slug: string | null;
  version: string;
  downloaded_at: string;
}

const PRODUCT_SELECT =
  "slug,title,subtitle,summary,overview,category,version,access_type,price_label,price_id,price_cents,cover_accent,highlights,faqs,collection_slug,sort_order,product_type,recurring_interval,bundle_product_slugs,is_active,product_assets(asset_id,position)";

type ProductRow = {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  overview: string;
  category: string;
  version: string;
  access_type: string;
  price_label: string;
  price_id: string | null;
  price_cents: number | null;
  cover_accent: string;
  highlights: string[] | null;
  faqs: unknown;
  collection_slug: string | null;
  product_type: string | null;
  recurring_interval: string | null;
  bundle_product_slugs: string[] | null;
  is_active: boolean | null;
  product_assets: { asset_id: string; position: number }[] | null;
};

function toProduct(row: ProductRow): Product {
  const faqs = Array.isArray(row.faqs) ? (row.faqs as ProductFaq[]) : [];
  return {
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    summary: row.summary,
    overview: row.overview,
    category: row.category,
    version: row.version,
    accessType: (row.access_type === "Free" ? "Free" : "Premium") as AccessType,
    priceLabel: row.price_label,
    priceId: row.price_id ?? null,
    priceCents: row.price_cents ?? null,
    coverAccent: row.cover_accent,
    highlights: row.highlights ?? [],
    faqs,
    collectionSlug: row.collection_slug,
    assetIds: [...(row.product_assets ?? [])]
      .sort((a, b) => a.position - b.position)
      .map((p) => p.asset_id),
    productType: (row.product_type === "subscription" || row.product_type === "bundle"
      ? row.product_type
      : "one_time") as Product["productType"],
    recurringInterval: row.recurring_interval ?? null,
    bundleProductSlugs: row.bundle_product_slugs ?? [],
    is_active: row.is_active ?? undefined,
  };
}

async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase.from("products").select(PRODUCT_SELECT).order("sort_order");
  if (error) throw error;
  return (data as unknown as ProductRow[]).map(toProduct);
}

export const productsQuery = queryOptions({
  queryKey: ["products"],
  staleTime: 5 * 60 * 1000,
  retry: 1,
  queryFn: () => withTimeout(fetchProducts(), QUERY_TIMEOUT_MS, "Products request"),
});

export function productReleasesQuery(slug: string) {
  return queryOptions({
    queryKey: ["product-releases", slug],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<ProductRelease[]> => {
      const { data, error } = await supabase
        .from("product_releases")
        .select("version,released_on,notes")
        .eq("product_slug", slug)
        .order("released_on", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((r) => ({
        version: r.version,
        releasedOn: r.released_on,
        notes: r.notes,
      }));
    },
  });
}

/* --------------------------------------------------------------- ownership */

export function useEntitlements() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["entitlements", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<Entitlement[]> => {
      const { data, error } = await supabase
        .from("entitlements")
        .select("product_slug,source,status,acquired_version,created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["entitlements", userId] });
    void queryClient.invalidateQueries({ queryKey: ["orders", userId] });
  };

  /**
   * Free products only. Entitlements and orders are never written from the
   * browser — the server verifies the caller and that the product is free.
   * Paid products go through Stripe checkout + the signed webhook.
   */
  const acquire = useMutation({
    mutationFn: async (product: {
      slug: string;
      title: string;
      accessType: AccessType;
      priceLabel: string;
      version: string;
    }) => {
      if (!userId) throw new Error("Sign in to add products to your library.");
      if (product.accessType !== "Free") {
        throw new Error("This product requires checkout.");
      }
      return await claimFreeProduct({ data: { productSlug: product.slug } });
    },
    onSuccess: invalidate,
  });

  return {
    entitlements: query.data ?? [],
    slugs: (query.data ?? []).map((e) => e.product_slug),
    isLoading: query.isLoading,
    error: query.error,
    acquire,
  };
}

export function useOrders() {
  const { userId } = useAuth();
  const query = useQuery({
    queryKey: ["orders", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<Order[]> => {
      const { data, error } = await supabase
        .from("orders")
        .select(
          "id,product_slug,order_ref,amount_label,status,provider,license_key,invoice_url,created_at,promotion_code,discount_cents,discount_percent,subtotal_cents,payment_intent_id",
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
  return {
    orders: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useDownloads() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["downloads", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<DownloadRecord[]> => {
      const { data, error } = await supabase
        .from("downloads")
        .select("asset_id,product_slug,version,downloaded_at")
        .order("downloaded_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const record = useMutation({
    mutationFn: async (input: { assetId: string; productSlug?: string; version?: string }) => {
      if (!userId) throw new Error("Sign in to download assets.");
      const { error } = await supabase.from("downloads").upsert(
        {
          user_id: userId,
          asset_id: input.assetId,
          product_slug: input.productSlug ?? null,
          version: input.version ?? "1.0",
          downloaded_at: new Date().toISOString(),
        },
        { onConflict: "user_id,asset_id" },
      );
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["downloads", userId] }),
  });

  return { downloads: query.data ?? [], isLoading: query.isLoading, error: query.error, record };
}