"use client";

import Image from "next/image";
import { useState } from "react";

type Coordinates = { latitude: number; longitude: number };
type Status = "idle" | "locating" | "set" | "blocked" | "failed";

const messages: Partial<Record<Status, string>> = {
  blocked:
    "Location is blocked. Allow location for this site in your browser settings, then try again.",
  failed: "We couldn’t get your location. Please try again.",
};

/** Optional shop location card: uses browser geolocation and submits hidden coordinates. */
export function ShopLocation() {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  function locate() {
    if (!("geolocation" in navigator)) {
      setStatus("failed");
      return;
    }

    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoordinates({
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
        setStatus("set");
      },
      (error) =>
        setStatus(error.code === error.PERMISSION_DENIED ? "blocked" : "failed"),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1">
        <p className="text-body-sm font-bold text-ink-900">Shop location</p>
        <p className="text-micro font-medium text-ink-400">(can skip for now)</p>
      </div>

      <div className="flex flex-col gap-2.5 rounded-btn border-[1.5px] border-ink-200 bg-white p-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-warn-100">
            <Image
              src="/icons/register-shop/pin.svg"
              alt=""
              width={18}
              height={18}
            />
          </span>
          <div className="min-w-0 flex flex-col gap-0.5">
            <p className="text-body font-extrabold text-ink-900">
              {coordinates ? "Location set" : "Not set yet"}
            </p>
            <p className="text-micro font-medium text-ink-600">
              {coordinates
                ? `${coordinates.latitude.toFixed(5)}, ${coordinates.longitude.toFixed(5)}`
                : "Needed for distance and Google Maps directions"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={locate}
          disabled={status === "locating"}
          className="flex w-full items-center justify-center gap-1.5 rounded-btn bg-brand-600 p-3 text-body-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
        >
          <Image
            src="/icons/register-shop/locate.svg"
            alt=""
            width={16}
            height={16}
          />
          {status === "locating" ? "Locating…" : "I’m at my shop"}
        </button>
      </div>

      <input type="hidden" name="latitude" value={coordinates?.latitude ?? ""} />
      <input type="hidden" name="longitude" value={coordinates?.longitude ?? ""} />

      {messages[status] && (
        <p role="status" className="text-caption font-medium text-ink-600">
          {messages[status]}
        </p>
      )}
    </div>
  );
}
