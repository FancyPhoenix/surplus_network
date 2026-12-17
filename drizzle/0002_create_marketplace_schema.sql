-- Marketplace schema: profiles, shops, shop_members, listings, listing_images, orders, order_items, reviews

CREATE TYPE "public"."shop_member_role" AS ENUM('owner', 'manager', 'staff');
CREATE TYPE "public"."listing_status" AS ENUM('available', 'reserved', 'sold_out', 'expired', 'archived');
CREATE TYPE "public"."order_status" AS ENUM('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled');

CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"display_name" varchar(160) NOT NULL,
	"phone" varchar(32),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "shops" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_by" uuid NOT NULL,
	"name" varchar(200) NOT NULL,
	"currency" char(3) NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "shops_currency_iso_4217" CHECK ("currency" ~ '^[A-Z]{3}$')
);

ALTER TABLE "shops" ADD CONSTRAINT "shops_created_by_profiles_id_fk"
	FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE restrict ON UPDATE no action;

CREATE TABLE "shop_members" (
	"shop_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" "shop_member_role" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "shop_members_pk" PRIMARY KEY("shop_id","user_id")
);

ALTER TABLE "shop_members" ADD CONSTRAINT "shop_members_shop_id_shops_id_fk"
	FOREIGN KEY ("shop_id") REFERENCES "public"."shops"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "shop_members" ADD CONSTRAINT "shop_members_user_id_profiles_id_fk"
	FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;

CREATE TABLE "listings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"shop_id" uuid NOT NULL,
	"name" varchar(200) NOT NULL,
	"price" numeric(12, 2) NOT NULL,
	"quantity_available" integer NOT NULL,
	"status" "listing_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "listings_price_non_negative" CHECK ("price" >= 0),
	CONSTRAINT "listings_quantity_available_non_negative" CHECK ("quantity_available" >= 0)
);

ALTER TABLE "listings" ADD CONSTRAINT "listings_shop_id_shops_id_fk"
	FOREIGN KEY ("shop_id") REFERENCES "public"."shops"("id") ON DELETE cascade ON UPDATE no action;

CREATE TABLE "listing_images" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"listing_id" uuid NOT NULL,
	"storage_path" text NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "listing_images_storage_path_key" UNIQUE("storage_path"),
	CONSTRAINT "listing_images_position_non_negative" CHECK ("position" >= 0)
);

ALTER TABLE "listing_images" ADD CONSTRAINT "listing_images_listing_id_listings_id_fk"
	FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;

CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"buyer_id" uuid NOT NULL,
	"shop_id" uuid NOT NULL,
	"status" "order_status" NOT NULL,
	"total_amount" numeric(12, 2) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_total_amount_non_negative" CHECK ("total_amount" >= 0)
);

ALTER TABLE "orders" ADD CONSTRAINT "orders_buyer_id_profiles_id_fk"
	FOREIGN KEY ("buyer_id") REFERENCES "public"."profiles"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "orders" ADD CONSTRAINT "orders_shop_id_shops_id_fk"
	FOREIGN KEY ("shop_id") REFERENCES "public"."shops"("id") ON DELETE restrict ON UPDATE no action;

CREATE TABLE "order_items" (
	"order_id" uuid NOT NULL,
	"listing_id" uuid NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price" numeric(12, 2) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "order_items_pk" PRIMARY KEY("order_id","listing_id"),
	CONSTRAINT "order_items_quantity_positive" CHECK ("quantity" > 0),
	CONSTRAINT "order_items_unit_price_non_negative" CHECK ("unit_price" >= 0)
);

ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk"
	FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_listing_id_listings_id_fk"
	FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE restrict ON UPDATE no action;

CREATE TABLE "reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"shop_id" uuid NOT NULL,
	"rating" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reviews_order_id_key" UNIQUE("order_id"),
	CONSTRAINT "reviews_rating_range" CHECK ("rating" between 1 and 5)
);

ALTER TABLE "reviews" ADD CONSTRAINT "reviews_order_id_orders_id_fk"
	FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_shop_id_shops_id_fk"
	FOREIGN KEY ("shop_id") REFERENCES "public"."shops"("id") ON DELETE cascade ON UPDATE no action;

CREATE INDEX "shops_created_by_idx" ON "shops" USING btree ("created_by");
CREATE INDEX "shop_members_user_id_idx" ON "shop_members" USING btree ("user_id");
CREATE INDEX "listings_shop_id_status_idx" ON "listings" USING btree ("shop_id","status");
CREATE INDEX "listings_status_idx" ON "listings" USING btree ("status");
CREATE INDEX "listing_images_listing_id_position_idx" ON "listing_images" USING btree ("listing_id","position");
CREATE INDEX "orders_buyer_id_idx" ON "orders" USING btree ("buyer_id");
CREATE INDEX "orders_shop_id_status_idx" ON "orders" USING btree ("shop_id","status");
CREATE INDEX "orders_status_idx" ON "orders" USING btree ("status");
CREATE INDEX "order_items_listing_id_idx" ON "order_items" USING btree ("listing_id");
CREATE INDEX "reviews_shop_id_idx" ON "reviews" USING btree ("shop_id");
