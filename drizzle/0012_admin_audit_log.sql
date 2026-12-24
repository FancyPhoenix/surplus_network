-- Admin audit log: who did what in the admin panel, and when.
-- Hand-written like 0005-0011 and safe to re-run (IF NOT EXISTS); see src/db/schema.ts.
-- Entries are only ever added. Names are copied at the time of the action so an
-- entry stays readable after the admin, shop or listing is deleted.

CREATE TABLE IF NOT EXISTS "admin_audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid REFERENCES "public"."profiles"("id") ON DELETE set null,
	"actor_name" varchar(160) NOT NULL,
	"action" varchar(40) NOT NULL,
	"target_type" varchar(20) NOT NULL,
	"target_id" uuid,
	"target_label" varchar(300),
	"details" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "admin_audit_log_created_at_idx" ON "admin_audit_log" USING btree ("created_at" DESC);
CREATE INDEX IF NOT EXISTS "admin_audit_log_target_idx" ON "admin_audit_log" USING btree ("target_type", "target_id");
