import { pgTable, integer, text } from "drizzle-orm/pg-core";

export const dbSetupTest = pgTable("db_setup_test", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  message: text("message").notNull(),
});