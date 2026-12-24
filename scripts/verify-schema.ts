import { readFileSync } from "node:fs";
import { config } from "dotenv";
import { sql } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/pg-core";
import { closeDb, getDb } from "../src/db";
import { authSchemaTables } from "../src/db/neon-auth-schema";
import { legacyTables } from "../src/db/legacy-schema";

config({ path: ".env.local" });

type Snapshot = {
  enums: Record<
    string,
    { name: string; schema: string; values: string[] }
  >;
  tables: Record<
    string,
    {
      name: string;
      schema: string;
      columns: Record<
        string,
        {
          name: string;
          type: string;
          notNull: boolean;
          primaryKey?: boolean;
          default?: string;
        }
      >;
      indexes: Record<string, { name: string }>;
      foreignKeys: Record<string, { name: string }>;
      uniqueConstraints: Record<string, { name: string }>;
      checkConstraints: Record<string, { name: string }>;
    }
  >;
};

const snapshot: Snapshot = JSON.parse(
  readFileSync("drizzle/meta/0003_snapshot.json", "utf8"),
);

// Composite primary keys declared with explicit names in the Drizzle schema.
const compositePkNames: Record<string, string> = {
  shop_members: "shop_members_pk",
  order_items: "order_items_pk",
};
const pkName = (table: string) => compositePkNames[table] ?? `${table}_pkey`;

/** Normalizes Postgres format_type output to Drizzle snapshot type spelling. */
function normalizeType(type: string): string {
  if (type === "serial") return "integer";
  if (type === "bigserial") return "bigint";
  return type
    .replace(/^character varying\((\d+)\)$/, "varchar($1)")
    .replace(/^character\((\d+)\)$/, "char($1)")
    .replace(/^numeric\((\d+),(\d+)\)$/, "numeric($1, $2)");
}

function diffSets(label: string, expected: string[], actual: string[]): string[] {
  const exp = new Set(expected);
  const act = new Set(actual);
  return [
    ...[...exp].filter((v) => !act.has(v)).map((v) => `${label}: missing ${v}`),
    ...[...act].filter((v) => !exp.has(v)).map((v) => `${label}: unexpected ${v}`),
  ];
}

async function main() {
  const db = getDb();
  const differences: string[] = [];

  const liveEnums = await db.execute(sql`
    SELECT t.typname AS name, array_agg(e.enumlabel ORDER BY e.enumsortorder) AS labels
    FROM pg_type t
    JOIN pg_enum e ON e.enumtypid = t.oid
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
    GROUP BY t.typname
  `);
  const expectedEnums = Object.values(snapshot.enums).map(
    (e) => `${e.name}(${e.values.join(",")})`,
  );
  const actualEnums = liveEnums.map((row) => {
    const labels = row.labels as unknown as string[];
    return `${String(row.name)}(${labels.join(",")})`;
  });
  differences.push(...diffSets("enum", expectedEnums, actualEnums));

  const liveColumns = await db.execute(sql`
    SELECT c.relname AS table_name, a.attname AS column_name,
           pg_catalog.format_type(a.atttypid, a.atttypmod) AS data_type,
           a.attnotnull AS not_null,
           pg_get_expr(d.adbin, d.adrelid) AS column_default
    FROM pg_attribute a
    JOIN pg_class c ON c.oid = a.attrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
    WHERE n.nspname = 'public' AND c.relkind = 'r' AND a.attnum > 0 AND NOT a.attisdropped
    ORDER BY c.relname, a.attnum
  `);

  const managedTables = new Set(
    Object.values(snapshot.tables).map((t) => t.name),
  );
  const liveTableNames = new Set(liveColumns.map((r) => String(r.table_name)));
  differences.push(
    ...diffSets(
      "public table",
      [...managedTables].sort(),
      [...liveTableNames].filter((t) => t !== "db_setup_test").sort(),
    ),
  );

  for (const table of Object.values(snapshot.tables)) {
    const expectedCols = Object.values(table.columns).map(
      (c) =>
        `${c.name}:${normalizeType(c.type)}:${c.notNull ? "notnull" : "null"}:${c.default ?? ""}`,
    );
    const actualCols = liveColumns
      .filter((r) => String(r.table_name) === table.name)
      .map(
        (r) =>
          `${String(r.column_name)}:${normalizeType(String(r.data_type))}:${
            r.not_null ? "notnull" : "null"
          }:${r.column_default == null ? "" : String(r.column_default)}`,
      );
    differences.push(...diffSets(`${table.name} column`, expectedCols, actualCols));
  }

  const liveConstraints = await db.execute(sql`
    SELECT c.relname AS table_name, con.conname AS name, con.contype AS type
    FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND con.contype <> 'n'
  `);
  const expectedConstraints: string[] = [];
  for (const table of Object.values(snapshot.tables)) {
    for (const key of [
      "foreignKeys",
      "uniqueConstraints",
      "checkConstraints",
    ] as const) {
      for (const item of Object.values(table[key])) {
        expectedConstraints.push(`${table.name}.${item.name}`);
      }
    }
    expectedConstraints.push(`${table.name}.${pkName(table.name)}`);
  }
  const actualConstraints = liveConstraints
    .filter((r) => String(r.table_name) !== "db_setup_test")
    .map((r) => `${String(r.table_name)}.${String(r.name)}`);
  differences.push(
    ...diffSets("constraint", expectedConstraints, actualConstraints),
  );

  const liveIndexes = await db.execute(sql`
    SELECT tablename AS table_name, indexname AS name
    FROM pg_indexes WHERE schemaname = 'public'
  `);
  const expectedIndexes = Object.values(snapshot.tables).flatMap((t) => [
    ...Object.values(t.indexes).map((i) => `${t.name}.${i.name}`),
    ...Object.values(t.uniqueConstraints).map((u) => `${t.name}.${u.name}`),
    `${t.name}.${pkName(t.name)}`,
  ]);
  const actualIndexes = liveIndexes
    .filter((r) => String(r.table_name) !== "db_setup_test")
    .map((r) => `${String(r.table_name)}.${String(r.name)}`);
  differences.push(...diffSets("index", expectedIndexes, actualIndexes));

  // Verify read-only models for neon_auth and legacy infrastructure tables.
  const readOnlyTables = [...authSchemaTables, ...legacyTables];
  const liveAllColumns = await db.execute(sql`
    SELECT n.nspname AS schema_name, c.relname AS table_name, a.attname AS column_name,
           pg_catalog.format_type(a.atttypid, a.atttypmod) AS data_type,
           a.attnotnull AS not_null, a.attidentity AS identity,
           pg_get_expr(d.adbin, d.adrelid) AS column_default
    FROM pg_attribute a
    JOIN pg_class c ON c.oid = a.attrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
    WHERE ((n.nspname IN ('neon_auth', 'drizzle'))
        OR (n.nspname = 'public' AND c.relname = 'db_setup_test'))
      AND c.relkind = 'r' AND a.attnum > 0 AND NOT a.attisdropped
  `);

  const liveDefaultKind = (def: unknown, identity: unknown) => {
    if (identity === "a" || identity === "d") return "identity";
    if (def == null) return "";
    const text = String(def);
    if (
      /^(gen_random_uuid\(\)|CURRENT_TIMESTAMP|now\(\)|nextval\()/i.test(text)
    ) {
      return "default";
    }
    return text;
  };

  for (const table of readOnlyTables) {
    const cfg = getTableConfig(table);
    const tableSchema = cfg.schema || "public";
    const expectedCols = cfg.columns.map((c) => {
      const col = c as typeof c & {
        generatedIdentity?: { type: string };
        generated?: unknown;
      };
      const defaultKind = col.generatedIdentity
        ? "identity"
        : col.generated
          ? "generated"
          : col.hasDefault
            ? "default"
            : "";
      return `${c.name}:${normalizeType(c.getSQLType())}:${c.notNull ? "notnull" : "null"}:${defaultKind}`;
    });
    const actualCols = liveAllColumns
      .filter(
        (r) =>
          String(r.schema_name) === tableSchema &&
          String(r.table_name) === cfg.name,
      )
      .map(
        (r) =>
          `${String(r.column_name)}:${normalizeType(String(r.data_type))}:${
            r.not_null ? "notnull" : "null"
          }:${liveDefaultKind(r.column_default, r.identity)}`,
      );
    differences.push(
      ...diffSets(
        `${tableSchema}.${cfg.name} read-only column`,
        expectedCols,
        actualCols,
      ),
    );

    const expectedNames = [
      ...cfg.foreignKeys.map((f) => {
        const ref = f.reference();
        return (
          ref.name ??
          `${cfg.name}_${ref.columns.map((c) => c.name).join("_")}_fkey`
        );
      }),
      ...cfg.indexes.map((i) => i.config.name),
      ...cfg.uniqueConstraints.map((u) => u.name),
      ...cfg.checks.map((c) => c.name),
      ...cfg.columns
        .filter((c) => c.primary)
        .map(() => `${cfg.name}_pkey`),
    ].filter(Boolean) as string[];
    const liveNames = await db.execute(sql`
      SELECT con.conname AS name
      FROM pg_constraint con
      JOIN pg_class c ON c.oid = con.conrelid
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = ${tableSchema} AND c.relname = ${cfg.name} AND con.contype <> 'n'
      UNION ALL
      SELECT indexname AS name FROM pg_indexes
      WHERE schemaname = ${tableSchema} AND tablename = ${cfg.name}
    `);
    differences.push(
      ...diffSets(
        `${tableSchema}.${cfg.name} read-only constraint/index`,
        [...new Set(expectedNames)],
        [...new Set(liveNames.map((r) => String(r.name)))],
      ),
    );
  }

  if (differences.length > 0) {
    console.error(`Schema mismatch (${differences.length} differences):`);
    for (const line of differences) console.error(`  - ${line}`);
    process.exitCode = 1;
    return;
  }

  console.log(
    `Schema matches database: ${managedTables.size} managed public tables, ` +
      `${expectedEnums.length} enums, ${expectedConstraints.length} constraints, ` +
      `${expectedIndexes.length} indexes, plus ${readOnlyTables.length} read-only tables verified.`,
  );
}

main()
  .catch((error) => {
    console.error("Schema verification failed:", error);
    process.exitCode = 1;
  })
  .finally(closeDb);
