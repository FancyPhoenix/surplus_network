"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Status = "idle" | "locating" | "updated" | "blocked" | "failed";

const messages: Partial<Record<Status, string>> = {
  blocked:
    "Location is blocked. Allow location for this site in your browser settings, then try again.",
  failed: "We couldn’t get your location. Please try again.",
};

/** Status line and the save/refresh button, saving to the buyer profile. */
export function RefreshLocation({ hasLocation }: { hasLocation: boolean }) {
  const router = useRouter();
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
      // Re-render server data (this page's status, the header pill).
      router.refresh();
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

  const errorMessage = saveError ?? messages[status];
  const label =
    status === "updated"
      ? "Saved just now"
      : hasLocation
        ? "Refresh it when you're somewhere new."
        : "Not set yet";

  return (
    <>
      <p className="text-caption font-medium text-ink-600" aria-live="polite">
        {label}
      </p>
      {errorMessage && (
        <p role="alert" className="text-caption font-medium text-danger-600">
          {errorMessage}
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
        {status === "locating" || saving
          ? "Saving your location…"
          : hasLocation || status === "updated"
            ? "Refresh my location"
            : "Use my current location"}
      </button>
    </>
  );
}
