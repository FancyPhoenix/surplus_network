CREATE TABLE "saved_shops" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"buyer_id" uuid NOT NULL,
	"shop_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saved_shops_buyer_shop_key" UNIQUE("buyer_id","shop_id")
);
--> statement-breakpoint
ALTER TABLE "saved_shops" ADD CONSTRAINT "saved_shops_buyer_id_profiles_id_fk" FOREIGN KEY ("buyer_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_shops" ADD CONSTRAINT "saved_shops_shop_id_shops_id_fk" FOREIGN KEY ("shop_id") REFERENCES "public"."shops"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "saved_shops_buyer_id_idx" ON "saved_shops" USING btree ("buyer_id");--> statement-breakpoint
CREATE INDEX "saved_shops_shop_id_idx" ON "saved_shops" USING btree ("shop_id");