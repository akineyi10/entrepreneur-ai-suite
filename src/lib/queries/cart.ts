import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { type Product, productsQuery } from "@/lib/queries/commerce";

export interface CartRow {
  id: string;
  product_slug: string;
  quantity: number;
}

export interface CartLine extends CartRow {
  product: Product | undefined;
  lineCents: number;
}

export function useCart() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const products = useQuery(productsQuery);

  const cart = useQuery({
    queryKey: ["cart", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<CartRow[]> => {
      const { data, error } = await supabase
        .from("cart_items")
        .select("id,product_slug,quantity")
        .order("created_at");
      if (error) throw error;
      return data ?? [];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["cart", userId] });

  const lines: CartLine[] = (cart.data ?? []).map((row) => {
    const product = (products.data ?? []).find((p) => p.slug === row.product_slug);
    return {
      ...row,
      product,
      lineCents: (product?.priceCents ?? 0) * row.quantity,
    };
  });

  const subtotalCents = lines.reduce((sum, l) => sum + l.lineCents, 0);

  const add = useMutation({
    mutationFn: async (input: { productSlug: string; quantity?: number }) => {
      if (!userId) throw new Error("Sign in to add items to your cart.");
      const existing = (cart.data ?? []).find((r) => r.product_slug === input.productSlug);
      if (existing) {
        const { error } = await supabase
          .from("cart_items")
          .update({ quantity: Math.min(20, existing.quantity + (input.quantity ?? 1)) })
          .eq("id", existing.id);
        if (error) throw error;
        return;
      }
      const { error } = await supabase
        .from("cart_items")
        .insert({ user_id: userId, product_slug: input.productSlug, quantity: input.quantity ?? 1 });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const setQuantity = useMutation({
    mutationFn: async (input: { id: string; quantity: number }) => {
      if (input.quantity < 1) {
        const { error } = await supabase.from("cart_items").delete().eq("id", input.id);
        if (error) throw error;
        return;
      }
      const { error } = await supabase
        .from("cart_items")
        .update({ quantity: Math.min(20, input.quantity) })
        .eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("cart_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const clear = useMutation({
    mutationFn: async () => {
      if (!userId) return;
      const { error } = await supabase.from("cart_items").delete().eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  return {
    lines,
    count: lines.reduce((n, l) => n + l.quantity, 0),
    subtotalCents,
    isLoading: cart.isLoading || products.isLoading,
    error: cart.error ?? products.error,
    refetch: cart.refetch,
    add,
    setQuantity,
    remove,
    clear,
  };
}

export function formatCents(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}
