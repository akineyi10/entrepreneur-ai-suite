import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

interface Review {
  id: string;
  user_id: string;
  rating: number;
  title: string;
  body: string;
  created_at: string;
}

function Stars({ value, label }: { value: number; label?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={label ?? `${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          className={n <= value ? "size-4 fill-primary text-primary" : "size-4 text-border"}
        />
      ))}
    </span>
  );
}

export function ProductReviews({ productSlug, canReview }: { productSlug: string; canReview: boolean }) {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const reviews = useQuery({
    queryKey: ["product-reviews", productSlug],
    queryFn: async (): Promise<Review[]> => {
      const { data, error } = await supabase
        .from("product_reviews")
        .select("id,user_id,rating,title,body,created_at")
        .eq("product_slug", productSlug)
        .eq("status", "published")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const submit = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("Sign in to leave a review.");
      const { error } = await supabase
        .from("product_reviews")
        .upsert(
          { user_id: userId, product_slug: productSlug, rating, title, body },
          { onConflict: "user_id,product_slug" },
        );
      if (error) throw error;
    },
    onSuccess: () => {
      setTitle("");
      setBody("");
      toast.success("Thanks for the review");
      void queryClient.invalidateQueries({ queryKey: ["product-reviews", productSlug] });
    },
    onError: (e) => toast.error("Could not save review", { description: (e as Error).message }),
  });

  const list = reviews.data ?? [];
  const average = list.length
    ? Math.round((list.reduce((s, r) => s + r.rating, 0) / list.length) * 10) / 10
    : 0;

  return (
    <section
      aria-labelledby={`reviews-${productSlug}`}
      className="rounded-2xl border border-border bg-background p-6 shadow-soft"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={`reviews-${productSlug}`} className="font-display text-lg font-semibold text-ink">
          Customer reviews
        </h2>
        {list.length > 0 && (
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <Stars value={Math.round(average)} label={`Average rating ${average} out of 5`} />
            {average} · {list.length} review{list.length === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {list.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          No reviews yet. Owners of this product can be the first to share how they used it.
        </p>
      ) : (
        <ul className="mt-4 space-y-4">
          {list.map((r) => (
            <li key={r.id} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center gap-3">
                <Stars value={r.rating} />
                <p className="text-sm font-semibold text-ink">{r.title || "Verified member"}</p>
                <span className="text-xs text-muted-foreground">{r.created_at.slice(0, 10)}</span>
              </div>
              {r.body && <p className="mt-2 text-sm text-muted-foreground">{r.body}</p>}
            </li>
          ))}
        </ul>
      )}

      {canReview && (
        <form
          className="mt-6 space-y-3 border-t border-border pt-5"
          onSubmit={(e) => {
            e.preventDefault();
            submit.mutate();
          }}
        >
          <div className="flex items-center gap-3">
            <label htmlFor={`rating-${productSlug}`} className="text-sm font-medium text-ink">
              Your rating
            </label>
            <select
              id={`rating-${productSlug}`}
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} star{n === 1 ? "" : "s"}
                </option>
              ))}
            </select>
          </div>
          <Input
            aria-label="Review title"
            placeholder="Summarise your experience"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
          />
          <Textarea
            aria-label="Review details"
            placeholder="What did this product help you build?"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={1000}
          />
          <Button type="submit" className="rounded-xl" disabled={submit.isPending}>
            {submit.isPending ? "Saving…" : "Publish review"}
          </Button>
        </form>
      )}
    </section>
  );
}
