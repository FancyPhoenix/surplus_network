"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";

type Status = "idle" | "locating" | "updated" | "blocked" | "failed";

const messages: Partial<Record<Status, string>> = {
  blocked:
    "Location is blocked. Allow location for this site in your browser settings, then try again.",
  failed: "We couldn’t get your location. Please try again.",
};

/** "Last updated" line and the "Refresh my location" button, using the browser's location. */
export function RefreshLocation({ initialLabel }: { initialLabel: string }) {
  const [status, setStatus] = useState<Status>("idle");

  function refresh() {
    if (!("geolocation" in navigator)) {
      setStatus("failed");
      return;
    }

    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      // TODO: send the position to the server once buyer locations are stored.
      () => setStatus("updated"),
      (error) =>
        setStatus(error.code === error.PERMISSION_DENIED ? "blocked" : "failed"),
      { enableHighAccuracy: false, timeout: 10_000 },
    );
  }

  const message = messages[status];

  return (
    <>
      <p className="text-caption font-medium text-ink-600" aria-live="polite">
        {status === "updated" ? "Last updated just now" : initialLabel}
      </p>
      {message && (
        <p role="alert" className="text-caption font-medium text-danger-600">
          {message}
        </p>
      )}
      <button
        type="button"
        onClick={refresh}
        disabled={status === "locating"}
        className="flex w-full items-center justify-center gap-2 rounded-btn border-[1.5px] border-brand-600 bg-white px-4 py-3.25 text-body font-bold text-brand-700 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:opacity-40"
      >
        <RefreshCw
          aria-hidden="true"
          className={`size-4 ${status === "locating" ? "animate-spin" : ""}`}
        />
        {status === "locating" ? "Finding your location…" : "Refresh my location"}
      </button>
    </>
  );
}
