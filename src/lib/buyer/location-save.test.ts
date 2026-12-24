import { afterEach, describe, expect, it, vi } from "vitest";
import { postLocation } from "./location-save";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("postLocation", () => {
  it("posts the coordinates and reports success", async () => {
    const fetch = vi.fn(async () => ({ ok: true }) as Response);
    vi.stubGlobal("fetch", fetch);

    expect(await postLocation(16.8661, 96.1951)).toEqual({ ok: true });
    expect(fetch).toHaveBeenCalledWith(
      "/api/buyer/location",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ latitude: 16.8661, longitude: 96.1951 }),
      }),
    );
  });

  it("returns the server's error message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false, json: async () => ({ error: "Not authenticated." }) }) as Response),
    );
    expect(await postLocation(16.8661, 96.1951)).toEqual({
      ok: false,
      message: "Not authenticated.",
    });
  });

  it("settles with a friendly error when the request never responds", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(() => {})));

    const pending = postLocation(16.8661, 96.1951, 15_000);
    await vi.advanceTimersByTimeAsync(15_000);
    expect(await pending).toEqual({
      ok: false,
      message: "Saving your location is taking too long. Please try again.",
    });
  });
});
