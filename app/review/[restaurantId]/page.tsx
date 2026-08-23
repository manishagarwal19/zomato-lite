"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function ReviewPage() {
  const { restaurantId } = useParams<{ restaurantId: string }>();
  const router = useRouter();

  const [restaurantName, setRestaurantName] = useState<string | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadName() {
      const res = await fetch(`/api/restaurants/${restaurantId}`);
      if (!res.ok) return;
      const data = await res.json();
      setRestaurantName(data.name);
    }
    loadName();
  }, [restaurantId]);

  const canSubmit = rating !== null && comment.trim() !== "" && !submitting;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: Number(restaurantId),
          rating,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        setSubmitting(false);
        return;
      }
      router.push(`/restaurant/${restaurantId}`);
    } catch (err) {
      setError(String(err));
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-[560px] px-6 py-16">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">
          {restaurantName ?? "…"}
        </h1>
        <p className="mt-1 text-sm text-stone-500">Write a review</p>
      </header>

      <form onSubmit={handleSubmit} className="mt-12">
        <fieldset>
          <legend className="text-xs font-medium uppercase tracking-wider text-stone-400">
            Your rating
          </legend>
          <div className="mt-3 flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`${star} star${star > 1 ? "s" : ""}`}
                onClick={() => setRating(star)}
                className={`rounded p-1 text-3xl leading-none transition-colors ${
                  rating !== null && star <= rating
                    ? "text-amber-700"
                    : "text-stone-300 hover:text-stone-400"
                }`}
              >
                ★
              </button>
            ))}
          </div>
          {rating !== null && (
            <p className="mt-2 text-sm text-stone-500">
              You picked {rating} of 5.
            </p>
          )}
        </fieldset>

        <div className="mt-10">
          <label
            htmlFor="comment"
            className="block text-xs font-medium uppercase tracking-wider text-stone-400"
          >
            Your review
          </label>
          <textarea
            id="comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={4}
            placeholder="What did you think?"
            className="mt-3 w-full resize-none rounded-md border border-stone-200 bg-white px-4 py-3 text-base outline-none placeholder:text-stone-400 focus:border-stone-500"
          />
        </div>

        {error && (
          <p role="alert" className="mt-6 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-8 w-full rounded-md bg-stone-900 px-5 py-3 text-sm font-medium text-stone-50 transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:bg-stone-300"
        >
          {submitting ? "Submitting…" : "Submit review"}
        </button>
      </form>
    </main>
  );
}
