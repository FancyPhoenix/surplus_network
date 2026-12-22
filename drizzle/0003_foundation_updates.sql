-- Backend foundation updates: selling modes, richer shop/listing fields, reports.
-- Written as an additive migration so the existing marketplace tables survive.

CREATE TYPE "public"."selling_kind" AS ENUM('discount', 'free');

ALTER TABLE "shops" ADD COLUMN "category" varchar(50);
UPDATE "shops" SET "category" = 'other' WHERE "category" IS NULL;
ALTER TABLE "shops" ALTER COLUMN "category" SET NOT NULL;

ALTER TABLE "shops" ADD COLUMN "address" text;
UPDATE "shops" SET "address" = '' WHERE "address" IS NULL;
ALTER TABLE "shops" ALTER COLUMN "address" SET NOT NULL;

ALTER TABLE "shops" ADD COLUMN "phone" varchar(32);
UPDATE "shops" SET "phone" = '' WHERE "phone" IS NULL;
ALTER TABLE "shops" ALTER COLUMN "phone" SET NOT NULL;

ALTER TABLE "shops" ADD COLUMN "photo_url" text;
ALTER TABLE "shops" ADD COLUMN "latitude" numeric(10, 7);
ALTER TABLE "shops" ADD COLUMN "longitude" numeric(10, 7);
ALTER TABLE "shops" ADD COLUMN "is_approved" boolean DEFAULT false NOT NULL;
ALTER TABLE "shops" ADD COLUMN "approved_at" timestamp with time zone;
CREATE INDEX "shops_is_approved_idx" ON "shops" USING btree ("is_approved");

ALTER TABLE "listings" ADD COLUMN "kind" "selling_kind";
UPDATE "listings" SET "kind" = 'discount' WHERE "kind" IS NULL;
ALTER TABLE "listings" ALTER COLUMN "kind" SET NOT NULL;

ALTER TABLE "listings" ADD COLUMN "original_price" numeric(12, 2);

ALTER TABLE "listings" ADD COLUMN "quantity_left" integer;
UPDATE "listings" SET "quantity_left" = "quantity_available" WHERE "quantity_left" IS NULL;
ALTER TABLE "listings" ALTER COLUMN "quantity_left" SET NOT NULL;

ALTER TABLE "listings" ADD COLUMN "pickup_until" timestamp with time zone;
UPDATE "listings" SET "pickup_until" = "created_at" WHERE "pickup_until" IS NULL;
ALTER TABLE "listings" ALTER COLUMN "pickup_until" SET NOT NULL;

ALTER TABLE "listings" ADD COLUMN "allergens" text[];
UPDATE "listings" SET "allergens" = '{}' WHERE "allergens" IS NULL;
ALTER TABLE "listings" ALTER COLUMN "allergens" SET NOT NULL;

ALTER TABLE "listings" ADD COLUMN "description" text;
ALTER TABLE "listings" ADD COLUMN "safe_to_eat" boolean DEFAULT false NOT NULL;
ALTER TABLE "listings" ADD COLUMN "sold_out_at" timestamp with time zone;

-- Free listings are represented by kind = 'free' and no price.
ALTER TABLE "listings" ALTER COLUMN "price" DROP NOT NULL;
ALTER TABLE "listings" ADD CONSTRAINT "listings_quantity_left_non_negative"
	CHECK ("quantity_left" >= 0);

CREATE TABLE "reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"listing_id" uuid NOT NULL,
	"reporter_id" uuid NOT NULL,
	"reason" varchar(50) NOT NULL,
	"details" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "reports" ADD CONSTRAINT "reports_listing_id_listings_id_fk"
	FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "reports" ADD CONSTRAINT "reports_reporter_id_profiles_id_fk"
	FOREIGN KEY ("reporter_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;

CREATE INDEX "reports_listing_id_idx" ON "reports" USING btree ("listing_id");
CREATE INDEX "reports_reporter_id_idx" ON "reports" USING btree ("reporter_id");
