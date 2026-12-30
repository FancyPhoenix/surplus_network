CREATE TABLE "pickup_verifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"listing_id" uuid NOT NULL,
	"buyer_id" uuid NOT NULL,
	"buyer_token" char(6) NOT NULL,
	"shop_token" char(6) NOT NULL,
	"shop_confirmed_at" timestamp with time zone,
	"buyer_confirmed_at" timestamp with time zone,
	"verified_at" timestamp with time zone,
	"order_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pickup_verifications_listing_buyer_key" UNIQUE("listing_id","buyer_id"),
	CONSTRAINT "pickup_verifications_order_key" UNIQUE("order_id"),
	CONSTRAINT "pickup_verifications_buyer_token_numeric" CHECK ("pickup_verifications"."buyer_token" ~ '^[0-9]{6}$'),
	CONSTRAINT "pickup_verifications_shop_token_numeric" CHECK ("pickup_verifications"."shop_token" ~ '^[0-9]{6}$'),
	CONSTRAINT "pickup_verifications_tokens_different" CHECK ("pickup_verifications"."buyer_token" <> "pickup_verifications"."shop_token")
);
--> statement-breakpoint
ALTER TABLE "pickup_verifications" ADD CONSTRAINT "pickup_verifications_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pickup_verifications" ADD CONSTRAINT "pickup_verifications_buyer_id_profiles_id_fk" FOREIGN KEY ("buyer_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pickup_verifications" ADD CONSTRAINT "pickup_verifications_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pickup_verifications_listing_idx" ON "pickup_verifications" USING btree ("listing_id");--> statement-breakpoint
CREATE INDEX "pickup_verifications_buyer_idx" ON "pickup_verifications" USING btree ("buyer_id");