"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { LocationAccessContent } from "@/lib/buyer/location-access";

type Props = {
  variant: "allow" | "required";
  content: LocationAccessContent;
};

type Status = "idle" | "locating" | "blocked" | "failed";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/**
 * Shared UI for Figma "Buyer · Allow location" and "Buyer · Location required".
 * Uses browser geolocation as a frontend-ready placeholder; persist the location
 * and gate buyer routes on the server when backend/auth is ready.
 */
export function LocationAccessCard({ variant, content }: Props) {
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
      router.push("/");
      router.refresh();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save location.");
    } finally {
      setSaving(false);
    }
  }

  function requestLocation() {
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
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setStatus("blocked");
          if (variant === "allow") router.push("/location-required");
          return;
        }
        setStatus("failed");
      },
      { enableHighAccuracy: false, timeout: 10_000 },
    );
  }

  const isRequired = variant === "required";
  const message =
    status === "blocked"
      ? "Location is still blocked. Allow it in your browser settings, then try again."
      : status === "failed"
        ? "We couldn’t get your location. Please try again."
        : saveError ?? null;

  return (
    <main className="min-h-screen bg-white lg:flex lg:min-h-screen lg:flex-col lg:bg-ink-100">
      <header className="hidden border-b border-ink-200 bg-white px-[120px] py-4 lg:block">
        <Link
          href="/"
          aria-label="Surplus home"
          className={`inline-flex size-10 items-center justify-center rounded-xl bg-brand-600 ${focusClasses}`}
        >
          <Image
            src="/surplus-logo-mark-white.svg"
            alt=""
            width={32}
            height={32}
          />
        </Link>
      </header>

      <div className="flex min-h-screen flex-col items-center px-6 pt-14 pb-6 lg:min-h-0 lg:flex-1 lg:justify-center lg:px-6 lg:py-10">
        <div className="flex w-full max-w-[342px] flex-1 flex-col items-center text-center lg:max-w-[520px] lg:flex-none lg:rounded-[28px] lg:border lg:border-ink-200 lg:bg-white lg:p-12">
          <div className="min-h-2 flex-1 lg:hidden" />

          <div
            className={`flex items-center justify-center rounded-full ${
              isRequired ? "size-[132px] bg-warn-100" : "size-44 bg-brand-100"
            }`}
          >
            <div
              className={`flex items-center justify-center rounded-full ${
                isRequired ? "size-20 bg-warn-500" : "size-[104px] bg-brand-600"
              }`}
            >
              <Image
                src={isRequired ? "/icons/location/location-off.svg" : "/icons/location/pin.svg"}
                alt=""
                width={isRequired ? 38 : 48}
                height={isRequired ? 38 : 48}
              />
            </div>
          </div>

          <h1
            className={`mt-5 font-extrabold text-ink-900 ${
              isRequired ? "text-[1.5rem] leading-normal" : "text-[1.625rem] leading-normal"
            } lg:mt-5`}
          >
            {content.title}
          </h1>
          <p className="mt-[18px] max-w-[342px] text-[0.875rem] font-medium leading-[1.3125rem] text-ink-600 lg:max-w-none">
            {content.description}
          </p>

          <div className="min-h-8 flex-1 lg:hidden" />

          <button
            type="button"
            onClick={requestLocation}
            disabled={status === "locating" || saving}
            className={`mt-6 flex w-full items-center justify-center gap-2 rounded-btn bg-brand-600 px-4 py-[15px] text-[1rem] font-extrabold text-white hover:bg-brand-700 disabled:opacity-60 ${focusClasses}`}
          >
            {isRequired ? (
              <Image
                src="/icons/location/refresh.svg"
                alt=""
                width={18}
                height={18}
                className={status === "locating" || saving ? "animate-spin" : ""}
              />
            ) : null}
            {status === "locating" || saving
              ? "Saving your location…"
              : content.primaryActionLabel}
          </button>

          {content.secondaryHint ? (
            <p className="mt-3 text-[0.75rem] font-medium leading-normal text-ink-400">
              {content.secondaryHint}
            </p>
          ) : null}

          {message ? (
            <p role="alert" className="mt-3 text-caption font-semibold text-danger-600">
              {message}
            </p>
          ) : null}

          {/* Without location, food isn't sorted by distance; the header keeps offering "Set your location". */}
          <Link
            href="/"
            className={`mt-3 rounded-lg px-3 py-2 text-body-sm font-bold text-ink-600 hover:bg-ink-100 hover:text-ink-900 ${focusClasses}`}
          >
            {content.skipLabel}
          </Link>

          {!isRequired ? <div className="h-3 lg:hidden" /> : null}
        </div>
      </div>
    </main>
  );
}
