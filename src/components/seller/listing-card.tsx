"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import {
  changeListingQuantity,
  markSoldOut,
} from "@/app/(seller)/seller/shop-owner-home/actions";
import type { SellerListing } from "@/lib/seller/shop-owner-home";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

const statusClasses: Record<SellerListing["status"] | "sold-out", string> = {
  live: "bg-brand-600 text-white",
  hidden: "bg-ink-900 text-white",
  "last-one": "bg-danger-500 text-white",
  "sold-out": "bg-ink-900 text-white",
};

/** One listing with its status, notice, quantity stepper and footer actions. */
export function ListingCard({
  listing,
  className = "",
}: {
  listing: SellerListing;
  className?: string;
}) {
  const [quantity, setQuantity] = useState(listing.quantity);
  const [soldOut, setSoldOut] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function changeQuantity(delta: number) {
    const next = Math.min(99, Math.max(0, quantity + delta));
    if (next === quantity || pending) return;

    setQuantity(next);
    startTransition(async () => {
      const result = await changeListingQuantity(listing.id, next);
      if (!result.ok) {
        setQuantity(quantity);
        setMessage(result.message);
      }
    });
  }

  function mark() {
    if (pending || soldOut) return;

    startTransition(async () => {
      const result = await markSoldOut(listing.id);
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      setSoldOut(true);
    });
  }

  const status = soldOut ? "sold-out" : listing.status;
  const statusLabel = soldOut ? "Sold out" : listing.statusLabel;
  const noticeTone = listing.notice?.tone === "danger" ? "danger" : "success";

  return (
    <article
      className={`flex flex-col gap-3 rounded-card border border-ink-200 bg-white p-3.5 shadow-card ${className}`}
    >
      <div className="flex items-center gap-3">
        <span className="flex size-15 shrink-0 items-center justify-center rounded-xl bg-brand-100">
          <Image
            src="/icons/shop-owner-home/image.svg"
            alt=""
            width={20}
            height={20}
          />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
          <h3 className="truncate text-[15px] font-bold text-ink-900">
            {listing.name}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-full px-2 py-0.75 text-micro font-bold ${
                listing.kind === "free"
                  ? "bg-warn-100 text-warn-500"
                  : "bg-brand-100 text-brand-700"
              }`}
            >
              {listing.kindLabel}
            </span>
            {listing.priceLabel && (
              <span
                className={`text-body-sm ${
                  listing.kind === "free"
                    ? "font-semibold text-ink-600"
                    : "font-extrabold text-brand-700"
                }`}
              >
                {listing.priceLabel}
              </span>
            )}
            {listing.originalPriceLabel && (
              <span className="text-micro font-medium text-ink-400 line-through">
                {listing.originalPriceLabel}
              </span>
            )}
          </div>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.75 text-micro font-bold ${statusClasses[status]}`}
        >
          {statusLabel}
        </span>
      </div>

      {listing.notice && (
        <div
          className={`flex items-start gap-2.5 rounded-xl px-3 py-2.5 ${
            noticeTone === "danger" ? "bg-danger-100" : "bg-brand-100"
          }`}
        >
          <span
            className={`flex size-5 shrink-0 items-center justify-center rounded-full ${
              noticeTone === "danger" ? "bg-danger-500" : "bg-brand-600"
            }`}
          >
            <Image
              src={`/icons/shop-owner-home/${noticeTone === "danger" ? "review" : "safe"}.svg`}
              alt=""
              width={14}
              height={14}
            />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p
              className={`text-caption font-extrabold ${
                noticeTone === "danger" ? "text-danger-500" : "text-brand-700"
              }`}
            >
              {listing.notice.title}
            </p>
            <p className="text-micro font-medium text-ink-600">
              {listing.notice.detail}
            </p>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 rounded-xl bg-ink-100 px-3 py-2.5">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-micro font-medium text-ink-600">
            Quantity left
          </span>
          <span className="truncate text-caption font-semibold text-ink-900">
            {listing.pickupUntil}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => changeQuantity(-1)}
            disabled={pending || soldOut || quantity === 0}
            aria-label={`Decrease quantity of ${listing.name}`}
            className={`flex size-8 items-center justify-center rounded-[10px] border border-ink-200 bg-white disabled:opacity-50 ${focusClasses}`}
          >
            <Image
              src="/icons/shop-owner-home/minus.svg"
              alt=""
              width={16}
              height={16}
            />
          </button>
          <span aria-live="polite" className="min-w-4 text-center text-[17px] font-extrabold text-ink-900">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => changeQuantity(1)}
            disabled={pending || soldOut || quantity === 99}
            aria-label={`Increase quantity of ${listing.name}`}
            className={`flex size-8 items-center justify-center rounded-[10px] bg-brand-600 disabled:opacity-50 ${focusClasses}`}
          >
            <Image
              src="/icons/shop-owner-home/plus.svg"
              alt=""
              width={16}
              height={16}
            />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1 text-micro font-medium text-ink-400">
          <Image
            src="/icons/shop-owner-home/refresh.svg"
            alt=""
            width={11}
            height={11}
          />
          {listing.updatedLabel}
        </span>
        <div className="flex items-center gap-2">
          <Link
            href={`/seller/edit-food/${listing.id}`}
            className={`flex items-center gap-1.25 rounded-[10px] border border-ink-200 bg-white px-3 py-1.75 text-caption font-bold text-ink-900 hover:bg-ink-100 ${focusClasses}`}
          >
            <Image
              src="/icons/shop-owner-home/pencil.svg"
              alt=""
              width={13}
              height={13}
            />
            Edit
          </Link>
          <button
            type="button"
            onClick={mark}
            disabled={pending || soldOut}
            className={`rounded-[10px] bg-danger-100 px-3 py-1.75 text-caption font-bold text-danger-500 hover:bg-danger-500 hover:text-white disabled:opacity-50 ${focusClasses}`}
          >
            {soldOut ? "Marked sold out" : "Mark sold out"}
          </button>
        </div>
      </div>

      {message && (
        <p role="status" className="text-caption font-medium text-danger-600">
          {message}
        </p>
      )}
    </article>
  );
}
