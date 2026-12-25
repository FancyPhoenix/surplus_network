import { describe, expect, it } from "vitest";
import { parsePickupTime } from "./pickup-time";

const now = new Date("2026-12-25T12:00:00");

describe("parsePickupTime", () => {
  it("accepts ISO and standard date strings", () => {
    expect(parsePickupTime("2026-12-26T10:00:00Z", now)?.toISOString()).toBe(
      "2026-12-26T10:00:00.000Z",
    );
    expect(parsePickupTime("December 26, 2026 8:30 PM", now)?.getHours()).toBe(20);
    expect(parsePickupTime("December 26, 2026 8:30 PM", now)?.getMinutes()).toBe(30);
  });

  it("reads relative days and clock times like the demo value", () => {
    const today = parsePickupTime("Today, 8:30 PM", now)!;
    expect(today.getFullYear()).toBe(2026);
    expect(today.getMonth()).toBe(11);
    expect(today.getDate()).toBe(25);
    expect(today.getHours()).toBe(20);
    expect(today.getMinutes()).toBe(30);

    // A time that already passed rolls to the next day so the post stays live.
    const late = parsePickupTime("Today, 8:30 PM", new Date("2026-12-25T21:00:00"))!;
    expect(late.getDate()).toBe(26);
    expect(late.getHours()).toBe(20);

    const tomorrow = parsePickupTime("tomorrow 9am", now)!;
    expect(tomorrow.getDate()).toBe(26);
    expect(tomorrow.getHours()).toBe(9);
  });

  it("reads bare clock times, numeric dates and month names", () => {
    const bare = parsePickupTime("8pm", now)!;
    expect(bare.getDate()).toBe(25);
    expect(bare.getHours()).toBe(20);

    const dmy = parsePickupTime("28/12/2026 18:45", now)!;
    expect(dmy.getMonth()).toBe(11);
    expect(dmy.getDate()).toBe(28);
    expect(dmy.getHours()).toBe(18);
    expect(dmy.getMinutes()).toBe(45);

    const mdy = parsePickupTime("12/28/2026 6:30 pm", now)!;
    expect(mdy.getDate()).toBe(28);
    expect(mdy.getHours()).toBe(18);
    expect(mdy.getMinutes()).toBe(30);

    const monthOnly = parsePickupTime("Dec 28, 8:30 PM", now)!;
    expect(monthOnly.getFullYear()).toBe(2026);
    expect(monthOnly.getMonth()).toBe(11);
    expect(monthOnly.getDate()).toBe(28);
    expect(monthOnly.getHours()).toBe(20);
  });

  it("reads relative durations and weekdays", () => {
    expect(parsePickupTime("in 30 mins", now)?.getTime()).toBe(
      now.getTime() + 30 * 60_000,
    );
    expect(parsePickupTime("in 2 hours", now)?.getTime()).toBe(
      now.getTime() + 2 * 60 * 60_000,
    );
    // 2026-12-25 is a Friday; next Monday is 2026-12-28.
    const monday = parsePickupTime("next Monday 5pm", now)!;
    expect(monday.getDate()).toBe(28);
    expect(monday.getHours()).toBe(17);
  });

  it("never rejects arbitrary free-form text", () => {
    for (const text of [
      "someday",
      "whenever",
      "after 5 or 6 maybe",
      "8:30 PM or 9",
      "တနင်္လာနေ့",
      "ASAP!!!",
      "🍕",
    ]) {
      const result = parsePickupTime(text, now);
      expect(result, text).toBeInstanceOf(Date);
      expect(Number.isNaN(result!.getTime()), text).toBe(false);
      expect(result!.getTime(), text).toBeGreaterThan(now.getTime());
    }
  });

  it("returns null only for empty or unsupported input", () => {
    expect(parsePickupTime("", now)).toBeNull();
    expect(parsePickupTime("   ", now)).toBeNull();
    expect(parsePickupTime(null, now)).toBeNull();
    expect(parsePickupTime(42, now)).toBeNull();
  });

  it("handles Date instances, including invalid ones", () => {
    expect(parsePickupTime(new Date("2026-12-26T10:00:00Z"), now)?.toISOString()).toBe(
      "2026-12-26T10:00:00.000Z",
    );
    const invalid = parsePickupTime(new Date("not a date"), now);
    expect(invalid).toBeInstanceOf(Date);
    expect(Number.isNaN(invalid!.getTime())).toBe(false);
  });
});
