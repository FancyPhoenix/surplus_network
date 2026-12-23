"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";

type Status = "idle" | "locating" | "updated" | "blocked" | "failed";

const messages: Partial<Record<Status, string>> = {
  blocked:
    "Location is blocked. Allow location for this site in your browser settings, then try again.",
  failed: "We couldn’t get your location. Please try again.",
};

/** "Last updated" line and the "Refresh my location" button, saving to the buyer profile. */
export function RefreshLocation({ initialLabel }: { initialLabel: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  async function saveLocation(latitude: number, longitude: number) {
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch("/api/buyer/location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ latitude, longitude }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Failed to save location.");
      }
      setStatus("updated");
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save location.");
      setStatus("failed");
    } finally {
      setSaving(false);
    }
  }

  function refresh() {
    if (!("geolocation" in navigator)) {
      setStatus("failed");
      return;
    }

    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        saveLocation(latitude, longitude);
      },
      (error) =>
        setStatus(error.code === error.PERMISSION_DENIED ? "blocked" : "failed"),
      { enableHighAccuracy: false, timeout: 10_000 },
    );
  }

  const message =
    saveError ??
    messages[status] ??
    (status === "updated" ? "Last updated just now" : undefined);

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
        disabled={status === "locating" || saving}
        className="flex w-full items-center justify-center gap-2 rounded-btn border-[1.5px] border-brand-600 bg-white px-4 py-3.25 text-body font-bold text-brand-700 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:opacity-40"
      >
        <RefreshCw
          aria-hidden="true"
          className={`size-4 ${status === "locating" || saving ? "animate-spin" : ""}`}
        />
        {status === "locating" || saving ? "Saving your location…" : "Refresh my location"}
      </button>
    </>
  );
}
