/** Small, framework-free validators shared by the HTTP route handlers. */

export type JsonObject = Record<string, unknown>;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export function isRecord(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Returns `null` for invalid JSON or a non-object body. */
export async function readJsonObject(req: Request): Promise<JsonObject | null> {
  try {
    const body: unknown = await req.json();
    return isRecord(body) ? body : null;
  } catch {
    return null;
  }
}

export function jsonError(message: string, status = 400): Response {
  return Response.json({ error: message }, { status });
}

/**
 * True when a database error is a foreign-key violation (Postgres 23503),
 * e.g. deleting a row that `ON DELETE RESTRICT` rows still point at.
 * Drizzle may wrap the driver error, so the cause chain is checked too.
 */
export function isForeignKeyViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 5 && isRecord(current); depth++) {
    if (current.code === "23503") return true;
    current = current.cause;
  }
  return false;
}

/** Required, trimmed text. Returns `null` when absent, empty, or too long. */
export function requiredText(value: unknown, max = 200): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null;
}

/**
 * Optional trimmed text.
 * `undefined` means the field was omitted; `null` means it was invalid.
 */
export function optionalText(
  value: unknown,
  max = 1000,
): string | null | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length <= max ? trimmed : null;
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function nonNegativeNumber(value: unknown): number | null {
  const number = toFiniteNumber(value);
  return number !== null && number >= 0 ? number : null;
}

export function integerBetween(
  value: unknown,
  min: number,
  max: number,
): number | null {
  const number = toFiniteNumber(value);
  return number !== null && Number.isInteger(number) && number >= min && number <= max
    ? number
    : null;
}

export function stringArray(
  value: unknown,
  maxItems = 30,
  maxLength = 200,
): string[] | null {
  if (!Array.isArray(value) || value.length > maxItems) return null;

  const items: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") return null;
    const trimmed = item.trim();
    if (trimmed.length === 0 || trimmed.length > maxLength) return null;
    items.push(trimmed);
  }
  return items;
}

export function dateValue(value: unknown): Date | null {
  if (typeof value !== "string" && !(value instanceof Date)) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export function isSellingKind(value: unknown): value is "discount" | "free" {
  return value === "discount" || value === "free";
}

/**
 * Maps a `{ ok, value? } | { ok: false, status, message }` result (as returned
 * by `src/lib/seller/team.ts`) to an uncached JSON response.
 */
export function resultResponse(
  result: { ok: true; value?: unknown } | { ok: false; status: number; message: string },
  okStatus = 200,
): Response {
  if (!result.ok) return jsonError(result.message, result.status);
  return Response.json(
    { ok: true, ...("value" in result ? { data: result.value } : {}) },
    { status: okStatus, headers: { "Cache-Control": "no-store" } },
  );
}
