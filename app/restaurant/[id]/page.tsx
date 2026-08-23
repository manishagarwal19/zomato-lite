"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

type RestaurantPage = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

function Stars({ count }: { count: number }) {
  return (
    <span className="text-amber-700" aria-label={`${count} out of 5 stars`}>
      {"★".repeat(count)}
      <span className="text-stone-300">{"★".repeat(5 - count)}</span>
    </span>
  );
}

export default function RestaurantPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<RestaurantPage | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/restaurants/${id}`);
      if (!res.ok) {
        setNotFound(true);
        return;
      }
      setData(await res.json());
    }
    load();
  }, [id]);

  if (notFound) {
    return (
      <main className="mx-auto max-w-[560px] px-6 py-24">
        <p className="text-stone-500">This restaurant does not exist.</p>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto max-w-[560px] px-6 py-24">
        <p className="text-stone-500">Loading…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[560px] px-6 py-16">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{data.name}</h1>
        <p className="mt-1 text-sm text-stone-500">
          {data.cuisine} · {data.area}
        </p>
      </header>

      {data.totalReviews === 0 ? (
        <section className="mt-16 rounded-lg border border-stone-200 p-10 text-center">
          <p className="font-medium">No reviews yet.</p>
          <p className="mt-2 text-sm text-stone-500">
            Be the first to write about {data.name}.
          </p>
          <Link
            href={`/review/${id}`}
            className="mt-6 inline-block rounded-md bg-stone-900 px-5 py-2.5 text-sm font-medium text-stone-50 hover:bg-stone-700"
          >
            Write the first review
          </Link>
        </section>
      ) : (
        <>
          <section className="mt-12 flex items-baseline gap-3">
            <span className="text-7xl font-semibold tracking-tight">
              {data.averageRating}
            </span>
            <span className="text-sm text-stone-500">
              {data.totalReviews}{" "}
              {data.totalReviews === 1 ? "review" : "reviews"}
            </span>
          </section>

          {data.latestReview && (
            <section
              aria-label="Latest review"
              className="mt-10 rounded-lg border border-stone-200 border-l-4 border-l-amber-700 bg-white p-5"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-amber-700">
                Latest
              </p>
              <div className="mt-3">
                <Stars count={data.latestReview.rating} />
                <p className="mt-2 leading-relaxed">
                  {data.latestReview.comment}
                </p>
                <p className="mt-2 text-xs text-stone-400">
                  {new Date(data.latestReview.createdAt).toLocaleDateString(
                    undefined,
                    { day: "numeric", month: "short", year: "numeric" }
                  )}
                </p>
              </div>
            </section>
          )}

          <section aria-label="Older reviews" className="mt-10">
            <h2 className="text-xs font-medium uppercase tracking-wider text-stone-400">
              Earlier reviews
            </h2>
            <ul className="divide-y divide-stone-200">
              {data.reviews.map((review) => (
                <li key={review.id} className="py-5">
                  <Stars count={review.rating} />
                  <p className="mt-1 leading-relaxed">{review.comment}</p>
                  <p className="mt-1 text-xs text-stone-400">
                    {new Date(review.createdAt).toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <footer className="mt-12 border-t border-stone-200 pt-8">
            <Link
              href={`/review/${id}`}
              className="inline-block rounded-md bg-stone-900 px-5 py-2.5 text-sm font-medium text-stone-50 hover:bg-stone-700"
            >
              Write a review
            </Link>
          </footer>
        </>
      )}
    </main>
  );
}
