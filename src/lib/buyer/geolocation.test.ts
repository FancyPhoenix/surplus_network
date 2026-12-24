import { afterEach, describe, expect, it, vi } from "vitest";
import { getCurrentLocation } from "./geolocation";

type Success = (position: { coords: { latitude: number; longitude: number } }) => void;
type Failure = (error: { code: number }) => void;

function stubGeolocation(getCurrentPosition: (success: Success, failure: Failure) => void) {
  vi.stubGlobal("navigator", { geolocation: { getCurrentPosition } });
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("getCurrentLocation", () => {
  it("returns the coordinates when the browser responds", async () => {
    stubGeolocation((success) => success({ coords: { latitude: 16.8661, longitude: 96.1951 } }));
    expect(await getCurrentLocation()).toEqual({
      ok: true,
      latitude: 16.8661,
      longitude: 96.1951,
    });
  });

  it("reports blocked when permission is denied", async () => {
    stubGeolocation((_success, failure) => failure({ code: 1 }));
    expect(await getCurrentLocation()).toEqual({ ok: false, reason: "blocked" });
  });

  it("reports failed on other geolocation errors", async () => {
    stubGeolocation((_success, failure) => failure({ code: 3 }));
    expect(await getCurrentLocation()).toEqual({ ok: false, reason: "failed" });
  });

  it("reports unsupported when geolocation is unavailable", async () => {
    vi.stubGlobal("navigator", {});
    expect(await getCurrentLocation()).toEqual({ ok: false, reason: "unsupported" });
  });

  it("settles with a timeout when the browser never calls back", async () => {
    vi.useFakeTimers();
    stubGeolocation(() => {});
    const pending = getCurrentLocation(10_000);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await pending).toEqual({ ok: false, reason: "timeout" });
  });

  it("ignores a late callback after the deadline", async () => {
    vi.useFakeTimers();
    let lateSuccess: Success | undefined;
    stubGeolocation((success) => {
      lateSuccess = success;
    });
    const pending = getCurrentLocation(5_000);
    await vi.advanceTimersByTimeAsync(5_000);
    expect(await pending).toEqual({ ok: false, reason: "timeout" });
    lateSuccess?.({ coords: { latitude: 16.8, longitude: 96.1 } });
  });
});
