import {
  bigint,
  integer,
  pgSchema,
  pgTable,
  serial,
  text,
} from "drizzle-orm/pg-core";

/**
 * Read-only models for pre-existing infrastructure tables that are not part of
 * the application's Drizzle migration snapshot:
 * - `public.db_setup_test`: created by migration 0000, kept for compatibility.
 * - `drizzle.__drizzle_migrations`: Drizzle Kit's migration bookkeeping table.
 *
 * Keeping them outside `src/db/schema.ts` prevents Drizzle Kit from generating
 * migrations that recreate or alter them.
 */

export const dbSetupTest = pgTable("db_setup_test", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  message: text("message").notNull(),
});

const drizzleMeta = pgSchema("drizzle");

export const drizzleMigrations = drizzleMeta.table("__drizzle_migrations", {
  id: serial("id").primaryKey(),
  hash: text("hash").notNull(),
  createdAt: bigint("created_at", { mode: "number" }),
});

export const legacyTables = [dbSetupTest, drizzleMigrations] as const;
