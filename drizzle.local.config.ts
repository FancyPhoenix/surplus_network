import { readFileSync } from "node:fs";
import { parse } from "dotenv";
import { defineConfig } from "drizzle-kit";

const env = parse(readFileSync(".env.local"));

const port = env.DB_PORT || "5438";

const expectedUrl = `postgresql://postgres:postgres@127.0.0.1:${port}/playground`;

if (env.DATABASE_URL !== expectedUrl) {
  throw new Error("Invalid local database configuration");
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: expectedUrl,
  },
});
