/**
 * Forgiving pick-up time parsing shared by the seller forms and API routes.
 *
 * Sellers type pick-up times in whatever format they like ("Today, 8:30 PM",
 * "8pm", "25/12 6:30", "in 2 hours", or free-form text). Any non-empty value
 * resolves to a valid, future Date so posting never fails on formatting and the
 * listing stays visible to buyers.
 */

const WEEKDAYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

const MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
] as const;

const AMPM_CLOCK = /\b(\d{1,2})(?:[:.](\d{2}))?\s*([ap])\.?\s*m\.?\b/i;
const HOUR24_CLOCK = /\b([01]?\d|2[0-3]):([0-5]\d)\b/;
const O_CLOCK = /\b(\d{1,2})\s*(?:o['’]?clock)\b/i;
const IN_DURATION =
  /\bin\s+(\d+)\s*(min(?:ute)?s?|h(?:our)?s?|d(?:ay)?s?)\b/i;
const NUMERIC_DATE =
  /\b(\d{1,4})[-/.](\d{1,2})(?:[-/.](\d{1,4}))?\b/;
const MONTH_NAME_DATE =
  /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?\b/i;

type Clock = { hours: number; minutes: number };

function copyOf(date: Date): Date {
  return new Date(date.getTime());
}

function addDays(date: Date, days: number): Date {
  const result = copyOf(date);
  result.setDate(result.getDate() + days);
  return result;
}

function endOfDay(date: Date): Date {
  const result = copyOf(date);
  result.setHours(23, 59, 0, 0);
  return result;
}

/** Default window for text that has no recognisable time at all. */
function defaultPickupTime(now: Date): Date {
  const tonight = endOfDay(now);
  return tonight.getTime() > now.getTime() ? tonight : endOfDay(addDays(now, 1));
}

/** Guarantees the listing does not expire the moment it is posted. */
function toFuture(date: Date, now: Date): Date {
  if (!Number.isNaN(date.getTime()) && date.getTime() > now.getTime()) return date;
  return defaultPickupTime(now);
}

/** Keeps the requested clock time, rolling forward if it already passed. */
function nextOccurrence(day: Date, clock: Clock, now: Date): Date {
  const result = copyOf(day);
  result.setHours(clock.hours, clock.minutes, 0, 0);
  while (result.getTime() <= now.getTime()) result.setDate(result.getDate() + 1);
  return result;
}

function readClock(text: string): Clock | null {
  const ampm = AMPM_CLOCK.exec(text);
  if (ampm) {
    const rawHours = Number(ampm[1]);
    const minutes = ampm[2] ? Number(ampm[2]) : 0;
    if (rawHours >= 1 && rawHours <= 12 && minutes < 60) {
      const hours = (rawHours % 12) + (ampm[3].toLowerCase() === "p" ? 12 : 0);
      return { hours, minutes };
    }
  }

  const hour24 = HOUR24_CLOCK.exec(text);
  if (hour24) return { hours: Number(hour24[1]), minutes: Number(hour24[2]) };

  const oClock = O_CLOCK.exec(text);
  if (oClock) {
    const hours = Number(oClock[1]);
    if (hours >= 1 && hours <= 12) return { hours, minutes: 0 };
  }
  return null;
}

function readDayOffset(text: string, now: Date): number | null {
  const lower = text.toLowerCase();

  if (/\btomorrow\b|\btmr\.?\b|\btmrw\.?\b/.test(lower)) return 1;
  if (/\btoday\b|\btonight\b/.test(lower)) return 0;

  for (const weekday of WEEKDAYS) {
    const match = new RegExp(`\\b(${weekday})\\b`).exec(lower);
    if (!match) continue;
    const target = WEEKDAYS.indexOf(weekday as (typeof WEEKDAYS)[number]);
    let days = (target - now.getDay() + 7) % 7;
    if (days === 0) days += 7;
    return days;
  }
  return null;
}

function atDate(year: number, monthIndex: number, day: number, clock: Clock | null): Date | null {
  const result = new Date(year, monthIndex, day);
  if (
    result.getFullYear() !== year ||
    result.getMonth() !== monthIndex ||
    result.getDate() !== day
  ) {
    return null;
  }
  if (clock) result.setHours(clock.hours, clock.minutes, 0, 0);
  else result.setHours(23, 59, 0, 0);
  return result;
}

function readNumericDate(text: string, clock: Clock | null, now: Date): Date | null {
  const match = NUMERIC_DATE.exec(text);
  if (!match) return null;

  const first = Number(match[1]);
  const second = Number(match[2]);
  const third = match[3] === undefined ? null : Number(match[3]);

  if (third !== null && match[1].length === 4) {
    return atDate(first, second - 1, third, clock);
  }
  if (third !== null) {
    const year = match[3].length === 2 ? 2000 + third : third;
    // Decide between DD/MM/YYYY and MM/DD/YYYY using the unambiguous field.
    if (first > 12) return atDate(year, second - 1, first, clock);
    if (second > 12) return atDate(year, first - 1, second, clock);
    return atDate(year, second - 1, first, clock);
  }

  const year = now.getFullYear();
  if (first > 12) return atDate(year, second - 1, first, clock);
  if (second > 12) return atDate(year, first - 1, second, clock);
  const dm = atDate(year, second - 1, first, clock);
  return dm ?? atDate(year, first - 1, second, clock);
}

function readMonthNameDate(text: string, clock: Clock | null, now: Date): Date | null {
  const match = MONTH_NAME_DATE.exec(text);
  if (!match) return null;
  const monthIndex = MONTHS.findIndex((month) => match[1].toLowerCase().startsWith(month));
  if (monthIndex < 0) return null;
  return atDate(match[3] ? Number(match[3]) : now.getFullYear(), monthIndex, Number(match[2]), clock);
}

/**
 * Parses any non-empty pick-up time text into a future Date.
 * Returns `null` only for empty input or values that are neither Date nor string.
 */
export function parsePickupTime(value: unknown, now = new Date()): Date | null {
  const anchor = Number.isNaN(now.getTime()) ? new Date() : now;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? defaultPickupTime(anchor) : toFuture(value, anchor);
  }
  if (typeof value !== "string") return null;

  const text = value.trim();
  if (!text) return null;

  const clock = readClock(text);

  const duration = IN_DURATION.exec(text);
  if (duration) {
    const amount = Number(duration[1]);
    const unit = duration[2].toLowerCase();
    const msPerUnit = unit.startsWith("min")
      ? 60_000
      : unit.startsWith("h")
        ? 60 * 60_000
        : 24 * 60 * 60_000;
    return new Date(anchor.getTime() + amount * msPerUnit);
  }

  // Relative day names are checked before `new Date`, which misreads phrases
  // like "next Monday 5pm".
  const dayOffset = readDayOffset(text, anchor);
  if (dayOffset !== null) {
    const day = addDays(anchor, dayOffset);
    return clock ? nextOccurrence(day, clock, anchor) : endOfDay(day);
  }

  // Month-name dates ("Dec 28, 8:30 PM", "December 26, 2026 8:30 PM"). Checked
  // before `new Date`, which defaults a missing year to 2001.
  const monthName = readMonthNameDate(text, clock, anchor);
  if (monthName) return toFuture(monthName, anchor);

  // ISO 8601, RFC 2822, and standard JS date strings.
  const direct = new Date(text);
  if (!Number.isNaN(direct.getTime())) return toFuture(direct, anchor);

  // Day-first numeric dates ("28/12/2026 18:45") that `new Date` rejects.
  const numeric = readNumericDate(text, clock, anchor);
  if (numeric) return toFuture(numeric, anchor);

  // A bare clock time ("8:30 PM", "20:30") means the next occurrence of that time.
  if (clock) return nextOccurrence(copyOf(anchor), clock, anchor);

  return defaultPickupTime(anchor);
}
