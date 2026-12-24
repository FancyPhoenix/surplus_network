import type { Column } from "drizzle-orm";

/**
 * A stand-in for the Drizzle client that answers `select … from … where …`
 * from in-memory rows. Tests that use it must mock `drizzle-orm`'s `eq`/`and`
 * with `fakeEq`/`fakeAnd` below, so the fake can read each condition.
 */
export type Condition = { column: Column; value: unknown };

export const fakeEq = (column: Column, value: unknown): Condition => ({ column, value });
export const fakeAnd = (...conditions: Condition[]) => conditions;

export function fakeDb<Row extends Record<string, unknown>>(
  rows: () => Row[],
  columnKey: (column: Column) => keyof Row,
) {
  return {
    select() {
      let conditions: Condition[] = [];
      let limit = Infinity;
      const query = {
        from: () => query,
        where(condition: Condition | Condition[]) {
          conditions = Array.isArray(condition) ? condition : [condition];
          return query;
        },
        limit(n: number) {
          limit = n;
          return query;
        },
        then<T>(resolve: (value: Row[]) => T, reject?: (error: unknown) => T) {
          const matches = rows()
            .filter((row) => conditions.every(({ column, value }) => row[columnKey(column)] === value))
            .slice(0, limit);
          return Promise.resolve(matches).then(resolve, reject);
        },
      };
      return query;
    },
  };
}
