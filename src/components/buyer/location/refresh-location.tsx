"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getCurrentLocation } from "@/lib/buyer/geolocation";
import { postLocation } from "@/lib/buyer/location-save";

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
    const result = await postLocation(latitude, longitude);
    if (result.ok) {
      setStatus("updated");
      // Re-render server data (this page's status, the header pill).
      router.refresh();
    } else {
      setSaveError(result.message);
      setStatus("failed");
    }
    setSaving(false);
  }

  async function refresh() {
    setStatus("locating");
    setSaveError(null);

    const result = await getCurrentLocation(10_000);
    if (!result.ok) {
      setStatus(result.reason === "blocked" ? "blocked" : "failed");
      return;
    }

    await saveLocation(result.latitude, result.longitude);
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
