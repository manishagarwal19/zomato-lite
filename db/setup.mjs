import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

async function runFile(path) {
  const raw = await readFile(path, "utf8");
  const statements = raw
    .split(";")
    .map((s) => s.replace(/--.*$/gm, "").trim())
    .filter(Boolean);
  for (const statement of statements) {
    await sql.query(statement);
  }
  return statements.length;
}

async function main() {
  console.log("Connecting to Neon...");

  await sql.query(`DROP TABLE IF EXISTS reviews`);
  await sql.query(`DROP TABLE IF EXISTS restaurants`);
  console.log("Cleared old tables (if any).");

  const schemaCount = await runFile("db/schema.sql");
  console.log(`Applied db/schema.sql (${schemaCount} statements).`);

  const seedCount = await runFile("db/seed.sql");
  console.log(`Applied db/seed.sql (${seedCount} statements).`);

  const restaurants = await sql`SELECT * FROM restaurants ORDER BY id`;
  const reviews = await sql`SELECT * FROM reviews ORDER BY id`;

  console.log("\nRestaurants now in the database:");
  console.table(
    restaurants.map((r) => ({
      id: r.id,
      name: r.name,
      cuisine: r.cuisine,
      area: r.area,
    }))
  );

  console.log("Reviews now in the database:");
  console.table(
    reviews.map((r) => ({
      id: r.id,
      restaurant_id: r.restaurant_id,
      rating: r.rating,
      comment: r.comment,
      created_at: new Date(r.created_at).toLocaleString(),
    }))
  );
}

main().catch((err) => {
  console.error("\nSetup FAILED:", err.message);
  process.exit(1);
});
