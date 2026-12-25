import { readFileSync } from "node:fs";
import { generateDrizzleJson, generateMigration } from "drizzle-kit/api";
import { expect, it } from "vitest";
import * as schema from "./schema";

const read = (file: string) => JSON.parse(readFileSync(`drizzle/meta/${file}`, "utf8"));

// Vercel migrates on every build. If this fails, the next `npm run db:generate`
// would recreate things that already exist: commit the newest migration's
// drizzle/meta/NNNN_snapshot.json, or generate the migration you're missing.
it("has a snapshot of the current schema for the newest migration", async () => {
  const { entries } = read("_journal.json") as { entries: { tag: string }[] };
  const newest = entries.at(-1)!.tag.slice(0, 4);
  const snapshot = read(`${newest}_snapshot.json`);
  expect(await generateMigration(snapshot, generateDrizzleJson(schema, snapshot.id))).toEqual([]);
}, 20_000);
