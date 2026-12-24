-- Team invitations: an owner invites a manager or staff member by email.
-- Hand-written like 0005-0009 and safe to re-run (IF NOT EXISTS); see src/db/schema.ts.

CREATE TABLE IF NOT EXISTS "shop_invites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"shop_id" uuid NOT NULL REFERENCES "public"."shops"("id") ON DELETE cascade,
	"email" varchar(320) NOT NULL,
	"role" "shop_member_role" NOT NULL,
	"invited_by" uuid REFERENCES "public"."profiles"("id") ON DELETE set null,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "shop_invites_shop_email_key" UNIQUE("shop_id", "email"),
	CONSTRAINT "shop_invites_role_not_owner" CHECK ("role" <> 'owner'),
	CONSTRAINT "shop_invites_email_lowercase" CHECK ("email" = lower("email"))
);

CREATE INDEX IF NOT EXISTS "shop_invites_email_idx" ON "shop_invites" USING btree ("email");
