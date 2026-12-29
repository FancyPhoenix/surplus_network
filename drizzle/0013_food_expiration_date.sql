-- Optional best-before / expiration date on listings, provided by the shop.
-- Safe to re-run (IF NOT EXISTS); see src/db/schema.ts.
ALTER TABLE "listings" ADD COLUMN IF NOT EXISTS "expiration_date" date;
