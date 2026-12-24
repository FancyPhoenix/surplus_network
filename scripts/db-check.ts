import { config } from "dotenv";
import { sql } from "drizzle-orm";
import { closeDb, getDb } from "../src/db";

config({ path: ".env.local" });

const expectedTables = [
  "profiles",
  "shops",
  "shop_members",
  "listings",
  "listing_images",
  "orders",
  "order_items",
  "reviews",
  "reports",
];

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing. Set it in .env.local.");
  }

  const db = getDb();
  const [info] = await db.execute(sql`
    SELECT current_database() AS database, current_user AS role
  `);

  const tables = await db.execute(sql`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_name IN (${sql.join(
        expectedTables.map((name) => sql`${name}`),
        sql`, `,
      )})
    ORDER BY table_name
  `);

  const present = tables.map((row) => String(row.table_name));
  const missing = expectedTables.filter((name) => !present.includes(name));

  console.log(`Connected to database "${String(info?.database)}" as "${String(info?.role)}".`);
  console.log(`Expected tables present: ${present.length}/${expectedTables.length}`);
  if (missing.length > 0) {
    console.log(`Missing tables (migration not applied): ${missing.join(", ")}`);
  }
}

main()
  .catch((error) => {
    console.error("Database connection check failed:", error);
    process.exitCode = 1;
  })
  .finally(closeDb);
