/**
 * Every shop is in Myanmar, so times are entered and shown in Myanmar time,
 * whatever time zone the server (UTC on Vercel) or the viewer's device uses.
 * Client-safe: no server imports.
 */
export const SHOP_TIME_ZONE = "Asia/Yangon";
/** Myanmar is UTC+06:30 all year (no daylight saving). */
const SHOP_UTC_OFFSET = "+06:30";
const SHOP_OFFSET_MS = 6.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const timeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: SHOP_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
});
const dateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: SHOP_TIME_ZONE,
  month: "short",
  day: "numeric",
});
const dateWithYearFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: SHOP_TIME_ZONE,
  month: "short",
  day: "numeric",
  year: "numeric",
});
const yearFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: SHOP_TIME_ZONE,
  year: "numeric",
});

/** "8:30 PM" */
export function formatShopTime(date: Date): string {
  // Some runtimes put a narrow no-break space before AM/PM; keep it plain.
  return timeFormat.format(date).replace(/\u202f/g, " ");
}

/** Midnight in Myanmar at the start of the day containing `date`. */
export function startOfShopDay(date: Date): Date {
  const local = date.getTime() + SHOP_OFFSET_MS;
  return new Date(Math.floor(local / DAY_MS) * DAY_MS - SHOP_OFFSET_MS);
}

/** "Today", "Tomorrow" or "Dec 27" */
export function shopDayLabel(date: Date, now = new Date()): string {
  const days = (startOfShopDay(date).getTime() - startOfShopDay(now).getTime()) / DAY_MS;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return dateFormat.format(date);
}

/** "8:30 PM" for today, otherwise with the date: "Dec 27, 8:30 PM" */
export function formatShopDateTime(date: Date, now = new Date()): string {
  const time = formatShopTime(date);
  return shopDayLabel(date, now) === "Today" ? time : `${dateFormat.format(date)}, ${time}`;
}

/** Value for `<input type="datetime-local">`, e.g. "2026-12-25T20:30" */
export function toPickupInput(date: Date): string {
  return new Date(date.getTime() + SHOP_OFFSET_MS).toISOString().slice(0, 16);
}

/**
 * Reads a pick-up time: a datetime-local value (taken as Myanmar time) or an
 * ISO timestamp with its own offset. Null for anything else.
 */
export function parsePickupTime(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(:\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})?$/.exec(value.trim());
  if (!match) return null;
  const [, minutes, seconds = "", offset] = match;

  // JavaScript rolls impossible dates over (Feb 31 → Mar 3); refuse them.
  const wallClock = new Date(`${minutes}Z`);
  if (Number.isNaN(wallClock.getTime()) || wallClock.toISOString().slice(0, 16) !== minutes) return null;

  const date = new Date(`${minutes}${seconds}${offset ?? SHOP_UTC_OFFSET}`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export type PickupTimeResult = { ok: true; date: Date } | { ok: false; message: string };

/** A pick-up time a seller may save: valid and still in the future. */
export function readPickupTime(value: unknown, now = new Date()): PickupTimeResult {
  const date = parsePickupTime(value);
  if (!date) return { ok: false, message: "Choose a valid pick-up date and time." };
  if (date <= now) return { ok: false, message: "Choose a pick-up time in the future." };
  return { ok: true, date };
}

/** Reads a date-only `<input type="date">` value as YYYY-MM-DD, or null if invalid. */
export function parseExpirationDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const date = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  // JavaScript rolls impossible dates over (Feb 31 → Mar 3); refuse them.
  const wallClock = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(wallClock.getTime()) || wallClock.toISOString().slice(0, 10) !== date) {
    return null;
  }
  return date;
}

export type ExpirationDateResult =
  | { ok: true; date: string | null }
  | { ok: false; message: string };

/** Optional expiration date: blank means none; otherwise a real date, today or later. */
export function readExpirationDate(value: unknown, now = new Date()): ExpirationDateResult {
  if (value === undefined || value === null || (typeof value === "string" && value.trim() === "")) {
    return { ok: true, date: null };
  }
  const date = parseExpirationDate(value);
  if (!date) return { ok: false, message: "Choose a valid expiration date." };
  const today = new Date(startOfShopDay(now).getTime() + SHOP_OFFSET_MS)
    .toISOString()
    .slice(0, 10);
  if (date < today) {
    return { ok: false, message: "Choose an expiration date that is not in the past." };
  }
  return { ok: true, date };
}

/** "today", "tomorrow", "Dec 30" or "Dec 30, 2027" in Myanmar time, to follow "Expires ". */
export function formatExpirationDate(value: string, now = new Date()): string {
  const date = parseExpirationDate(value);
  if (!date) return value;
  const noon = new Date(`${date}T12:00${SHOP_UTC_OFFSET}`);
  const label = shopDayLabel(noon, now);
  if (label === "Today" || label === "Tomorrow") return label.toLowerCase();
  return date.startsWith(`${yearFormat.format(now)}-`) ? label : dateWithYearFormat.format(noon);
}
