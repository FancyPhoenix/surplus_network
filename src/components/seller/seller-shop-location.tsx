"use client";

import { ChevronLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { submitShopLocation } from "@/app/(seller)/seller/profile/shop-location/actions";
import { SellerProfileDesktopShell } from "./seller-profile-shell";
import type { SellerShopLocation } from "@/lib/seller/profile-pages";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** Figma "Seller · Shop location" (mobile + desktop settings panel). */
export function SellerShopLocationScreen({
  location,
  shopPreviewHref,
}: {
  location: SellerShopLocation;
  shopPreviewHref: string;
}) {
  const [saved, setSaved] = useState(location.saved);
  const [placeLabel, setPlaceLabel] = useState(location.placeLabel);
  const [note, setNote] = useState(location.setOnLabel);
  const [status, setStatus] = useState<"idle" | "locating" | "error">("idle");

  function updateLocation() {
    if (!("geolocation" in navigator)) {
      setStatus("error");
      setNote("We couldn’t get your location. Please try again.");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const result = await submitShopLocation(latitude, longitude);
        if (result.ok) {
          setSaved(true);
          setPlaceLabel(result.placeLabel ?? null);
          setStatus("idle");
          setNote("Updated just now from inside your shop.");
        } else {
          setStatus("error");
          setNote(result.message ?? "We couldn’t save your location. Please try again.");
        }
      },
      () => {
        setStatus("error");
        setNote("We couldn’t get your location. Please try again.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  const card = (
    <section className="rounded-[18px] border border-ink-200 bg-white p-4">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-100">
          <Image src="/icons/seller-shop-location/pin.svg" alt="" width={22} height={22} />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="text-title font-extrabold text-ink-900">
              {saved ? "Location saved" : "Location not set"}
            </p>
            {saved && <Image src="/icons/seller-shop-location/check.svg" alt="" width={18} height={18} />}
          </div>
          {saved && placeLabel && (
            <p className="mt-0.5 text-body font-bold text-ink-900">Near {placeLabel}</p>
          )}
          <p className={`mt-1 text-body-sm font-medium ${status === "error" ? "text-danger-600" : "text-ink-600"}`}>
            {note}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={updateLocation}
        disabled={status === "locating"}
        className={`mt-4 flex w-full items-center justify-center gap-2 rounded-btn bg-brand-600 px-4 py-3.5 text-body-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50 ${focusClasses}`}
      >
        <Image src="/icons/seller-shop-location/locate.svg" alt="" width={16} height={16} />
        {status === "locating" ? "Getting location…" : location.buttonLabel}
      </button>
      <p className="mt-3 text-caption font-medium text-ink-600">{location.note}</p>
      {saved && placeLabel && (
        <p className="mt-1 text-micro font-medium text-ink-400">Area name from © OpenStreetMap contributors</p>
      )}
    </section>
  );

  return (
    <>
      <div className="min-h-screen bg-ink-100 lg:hidden">
        <header className="border-b border-ink-200 bg-white px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/seller/profile"
              aria-label="Back"
              className={`flex size-9 items-center justify-center rounded-full bg-ink-100 text-ink-900 hover:bg-ink-200 ${focusClasses}`}
            >
              <ChevronLeft aria-hidden="true" className="size-4.5" />
            </Link>
            <h1 className="text-title font-extrabold text-ink-900">Shop location</h1>
          </div>
        </header>
        <main className="px-4 pt-4">{card}</main>
      </div>

      <SellerProfileDesktopShell
        shopName={location.shopName}
        approvalLabel={location.approvalLabel}
        shopPreviewHref={shopPreviewHref}
        active="location"
        title="Shop location"
        subtitle="Used for distance and Google Maps directions"
      >
        {card}
      </SellerProfileDesktopShell>
    </>
  );
}
