export type SaveLocationResult = { ok: true } | { ok: false; message: string };

/**
 * Saves the buyer's coordinates, always settling within `timeoutMs`.
 *
 * The abort signal cancels real requests, and the racing deadline also covers
 * a fetch wrapper or service worker that ignores the signal, so the button can
 * never stay stuck on "Saving your location…".
 */
export async function postLocation(
  latitude: number,
  longitude: number,
  timeoutMs = 15_000,
): Promise<SaveLocationResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const res = await Promise.race([
      fetch("/api/buyer/location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ latitude, longitude }),
        signal: AbortSignal.timeout(timeoutMs),
      }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new DOMException("Timed out", "TimeoutError")),
          timeoutMs,
        );
      }),
    ]);

    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, message: body.error ?? "Failed to save location." };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error && err.name === "TimeoutError"
          ? "Saving your location is taking too long. Please try again."
          : err instanceof Error
            ? err.message
            : "Failed to save location.",
    };
  } finally {
    clearTimeout(timer);
  }
}
