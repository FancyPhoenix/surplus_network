/**
 * Makes someone an admin from the command line. This is how the first admin
 * gets in: nobody can use the Admins page until one admin exists.
 *
 *   npm run admin:add -- someone@example.com
 *
 * They must have signed in to Surplus once. Uses the database in .env.local,
 * and the change is recorded in the admin Activity log as "Setup script".
 */
import { config } from "dotenv";

config({ path: ".env.local" });

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error("Usage: npm run admin:add -- someone@example.com");
    process.exit(1);
  }
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing. Set it in .env.local.");
  }

  // Imported after .env.local is loaded.
  const { closeDb } = await import("../src/db");
  const { grantAdmin } = await import("../src/lib/admin/admins");

  const host = new URL(process.env.DATABASE_URL).hostname;
  const branch = process.env.NEON_BRANCH ? `Neon branch "${process.env.NEON_BRANCH}"` : host;
  console.log(`Database: ${branch}`);

  try {
    const result = await grantAdmin({ userId: null, name: "Setup script" }, email);
    if (!result.ok) {
      console.error(result.message);
      process.exitCode = 1;
      return;
    }
    console.log(`${result.admin.name} (${result.admin.email}) is now an admin. Open /admin after signing in.`);
  } finally {
    await closeDb();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
