import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { checkout, type AccessType } from "@/lib/commerce/payments";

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
}

export interface DownloadRecord {
  asset_id: string;
  product_slug: string | null;
  version: string;
  downloaded_at: string;
}

const PRODUCT_SELECT =
  "slug,title,subtitle,summary,overview,category,version,access_type,price_label,price_id,price_cents,cover_accent,highlights,faqs,collection_slug,sort_order,product_assets(asset_id,position)";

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
  };
}

export const productsQuery = queryOptions({
  queryKey: ["products"],
  staleTime: 5 * 60 * 1000,
  queryFn: async (): Promise<Product[]> => {
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .order("sort_order");
    if (error) throw error;
    return (data as unknown as ProductRow[]).map(toProduct);
  },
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

  /** Runs the active payment provider, then records the entitlement + order. */
  const acquire = useMutation({
    mutationFn: async (product: {
      slug: string;
      title: string;
      accessType: AccessType;
      priceLabel: string;
      version: string;
    }) => {
      if (!userId) throw new Error("Sign in to add products to your library.");
      const result = await checkout({
        productSlug: product.slug,
        productTitle: product.title,
        accessType: product.accessType,
        priceLabel: product.priceLabel,
      });

      if (result.outcome === "redirect" && result.redirectUrl) {
        window.location.assign(result.redirectUrl);
        return result;
      }

      const { error: entError } = await supabase.from("entitlements").upsert(
        {
          user_id: userId,
          product_slug: product.slug,
          source: result.provider,
          status: "active",
          acquired_version: product.version,
        },
        { onConflict: "user_id,product_slug" },
      );
      if (entError) throw entError;

      const { error: orderError } = await supabase.from("orders").insert({
        user_id: userId,
        product_slug: product.slug,
        order_ref: result.orderRef,
        amount_label: result.amountLabel,
        status: product.accessType === "Free" ? "complimentary" : "paid",
        provider: result.provider,
        license_key: result.licenseKey,
      });
      if (orderError) throw orderError;

      return result;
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
          "id,product_slug,order_ref,amount_label,status,provider,license_key,invoice_url,created_at",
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