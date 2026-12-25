import { describe, expect, it } from "vitest";
import {
  formatShopDateTime,
  formatShopTime,
  parsePickupTime,
  readPickupTime,
  shopDayLabel,
  startOfShopDay,
  toPickupInput,
} from "./time";

// 8:30 PM in Yangon.
const EVENING = new Date("2026-12-25T14:00:00Z");
const NOW = new Date("2026-12-25T10:00:00Z");

describe("Myanmar shop time", () => {
  it("shows Myanmar time whatever the server's time zone", () => {
    expect(formatShopTime(EVENING)).toBe("8:30 PM");
    expect(formatShopDateTime(EVENING, NOW)).toBe("8:30 PM");
    expect(formatShopDateTime(new Date("2026-12-27T14:00:00Z"), NOW)).toBe("Dec 27, 8:30 PM");
  });

  it("changes day at midnight in Myanmar, not UTC", () => {
    expect(startOfShopDay(EVENING).toISOString()).toBe("2026-12-24T17:30:00.000Z");
    expect(shopDayLabel(new Date("2026-12-25T17:29:00Z"), NOW)).toBe("Today");
    expect(shopDayLabel(new Date("2026-12-25T17:30:00Z"), NOW)).toBe("Tomorrow");
    expect(shopDayLabel(new Date("2026-12-24T17:00:00Z"), NOW)).toBe("Dec 24");
  });

  it("reads the picker as Myanmar time and round-trips it", () => {
    expect(parsePickupTime("2026-12-25T20:30")).toEqual(EVENING);
    expect(parsePickupTime(toPickupInput(EVENING))).toEqual(EVENING);
    expect(parsePickupTime("2026-12-25T14:00:00.000Z")).toEqual(EVENING);
  });

  it.each(["Today, 8:30 PM", "Dec 25, 08:30 PM", "", "2026-02-31T10:00", "2026-12-25T25:00", null])(
    "refuses %s instead of guessing",
    (value) => expect(parsePickupTime(value)).toBeNull(),
  );

  it("refuses times that have passed", () => {
    expect(readPickupTime("2026-12-25T20:30", NOW)).toEqual({ ok: true, date: EVENING });
    expect(readPickupTime("2026-12-25T16:30", NOW).ok).toBe(false);
  });
});
