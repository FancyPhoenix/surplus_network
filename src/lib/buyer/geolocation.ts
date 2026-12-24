export type LocationResult =
  | { ok: true; latitude: number; longitude: number }
  | { ok: false; reason: "unsupported" | "blocked" | "timeout" | "failed" };

/**
 * Gets the browser's current position, guaranteed to settle.
 *
 * `navigator.geolocation.getCurrentPosition`'s own `timeout` only starts once
 * permission is granted, so an unanswered permission prompt (or an in-app
 * browser that never invokes either callback) can leave the UI stuck in its
 * loading state forever. A client-side deadline ensures the caller can always
 * re-enable the button and offer a retry.
 */
export function getCurrentLocation(timeoutMs = 10_000): Promise<LocationResult> {
  if (
    typeof navigator === "undefined" ||
    !("geolocation" in navigator) ||
    !navigator.geolocation
  ) {
    return Promise.resolve({ ok: false, reason: "unsupported" });
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (result: LocationResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    const timer = setTimeout(() => finish({ ok: false, reason: "timeout" }), timeoutMs);

    try {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
            finish({ ok: false, reason: "failed" });
            return;
          }
          finish({ ok: true, latitude, longitude });
        },
        (error) => {
          // GeolocationPositionError.PERMISSION_DENIED is always 1.
          finish({ ok: false, reason: error?.code === 1 ? "blocked" : "failed" });
        },
        { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 60_000 },
      );
    } catch {
      finish({ ok: false, reason: "failed" });
    }
  });
}
