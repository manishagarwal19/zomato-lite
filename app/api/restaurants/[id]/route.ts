import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

type ReviewRow = {
  id: number;
  rating: number;
  comment: string;
  created_at: string;
};

function toReview(row: ReviewRow) {
  return {
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const restaurantId = Number(id);

  if (!Number.isInteger(restaurantId)) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 404 }
    );
  }

  const restaurantRows = await sql`
    SELECT name, cuisine, area
    FROM restaurants
    WHERE id = ${restaurantId}
  `;
  if (restaurantRows.length === 0) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 404 }
    );
  }

  const stats = await sql`
    SELECT COUNT(*)::int AS total, AVG(rating) AS average
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
  `;

  const allReviews = (await sql`
    SELECT id, rating, comment, created_at
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
    ORDER BY created_at DESC
  `) as ReviewRow[];

  const totalReviews = stats[0].total;
  const hasReviews = totalReviews > 0;

  return NextResponse.json({
    name: restaurantRows[0].name,
    cuisine: restaurantRows[0].cuisine,
    area: restaurantRows[0].area,
    averageRating:
      totalReviews === 0 ? null : Math.round(Number(stats[0].average) * 10) / 10,
    totalReviews,
    latestReview: hasReviews ? toReview(allReviews[0]) : null,
    reviews: hasReviews ? allReviews.slice(1).map(toReview) : [],
  });
}
