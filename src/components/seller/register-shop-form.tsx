"use client";

import { CircleCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { submitShopRegistration } from "@/app/(seller)/seller/register-shop/actions";
import {
  initialRegisterShopState,
  registerShopDemo,
  shopTypes,
  SHOP_PHOTO_ACCEPT,
  type ShopTypeSlug,
} from "@/lib/seller/form-shared";
import { ShopLocation } from "./shop-location";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";
const inputClasses =
  "w-full rounded-btn border-[1.5px] bg-white p-3.5 text-body-lg font-semibold text-ink-900 outline-none placeholder:text-ink-400";

function RequiredLabel({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="flex gap-1 text-body-sm font-bold text-ink-900">
      {children}
      <span className="text-danger-500" aria-hidden="true">
        *
      </span>
    </label>
  );
}

/** Figma "Register shop" form. Example values live in the seller shop boundary. */
export function RegisterShopForm() {
  const [state, formAction, pending] = useActionState(
    submitShopRegistration,
    initialRegisterShopState,
  );
  // Controlled so typed values stay put when the server sends back an error.
  // Start empty; the design's examples are shown as placeholders only, so they
  // can't be submitted by accident.
  const [shopName, setShopName] = useState("");
  const [shopType, setShopType] = useState<ShopTypeSlug>("bakery");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [photoName, setPhotoName] = useState("");

  if (state.status === "submitted") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-card border border-ink-200 bg-white p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-brand-100 text-brand-600">
          <CircleCheck aria-hidden="true" className="size-6" strokeWidth={2.5} />
        </span>
        <h2 className="text-title font-extrabold text-ink-900">
          Shop submitted for review
        </h2>
        <p className="text-body-sm font-medium text-ink-600">
          Our team will check your shop — usually within 1 day.
        </p>
        <p className="rounded-xl bg-brand-50 px-3 py-2 text-caption font-semibold text-brand-700">
          Demo shop ID: {state.shopId}
        </p>
        <Link
          href="/seller/sign-in"
          className={`rounded-btn border-[1.5px] border-ink-200 px-4 py-3 text-body font-bold text-ink-900 hover:bg-ink-100 ${focusClasses}`}
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  const error = state.status === "error" ? state : null;
  const errorFor = (field: NonNullable<typeof error>["field"]) =>
    error && error.field === field ? error.message : null;

  return (
    <form
      action={formAction}
      noValidate
      className="flex flex-col gap-[18px] pb-[calc(140px+env(safe-area-inset-bottom))] lg:pb-0"
    >
      <div className="flex flex-col gap-2">
        <RequiredLabel htmlFor="shop-name">Shop name</RequiredLabel>
        <input
          id="shop-name"
          name="shopName"
          type="text"
          value={shopName}
          placeholder={registerShopDemo.shopName}
          onChange={(event) => setShopName(event.target.value)}
          aria-invalid={Boolean(errorFor("shopName")) || undefined}
          aria-describedby={errorFor("shopName") ? "shop-name-error" : undefined}
          className={`${inputClasses} ${
            errorFor("shopName")
              ? "border-danger-500 focus-visible:outline-danger-500"
              : "border-ink-200 focus-visible:outline-brand-700"
          }`}
        />
        {errorFor("shopName") && (
          <p id="shop-name-error" role="alert" className="text-caption font-medium text-danger-600">
            {errorFor("shopName")}
          </p>
        )}
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="flex gap-1 text-body-sm font-bold text-ink-900">
          Shop type
          <span className="text-danger-500" aria-hidden="true">
            *
          </span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {shopTypes.map(({ slug, label }) => {
            const active = shopType === slug;
            return (
              <label
                key={slug}
                className={`cursor-pointer rounded-full px-3.5 py-2 text-body-sm ${
                  active
                    ? "bg-brand-600 font-bold text-white"
                    : "border border-ink-200 bg-white font-semibold text-ink-600 hover:bg-brand-50"
                } focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-700`}
              >
                <input
                  type="radio"
                  name="shopType"
                  value={slug}
                  checked={active}
                  onChange={() => setShopType(slug)}
                  className="sr-only"
                />
                {label}
              </label>
            );
          })}
        </div>
        {errorFor("shopType") && (
          <p role="alert" className="text-caption font-medium text-danger-600">
            {errorFor("shopType")}
          </p>
        )}
      </fieldset>

      <div className="flex flex-col gap-2">
        <RequiredLabel htmlFor="shop-address">Address</RequiredLabel>
        <div
          className={`flex rounded-btn border-[1.5px] bg-white p-3.5 ${
            errorFor("address")
              ? "border-danger-500"
              : "border-ink-200 focus-within:border-brand-600 focus-within:ring-1 focus-within:ring-brand-600"
          }`}
        >
          <textarea
            id="shop-address"
            name="address"
            rows={2}
            value={address}
            placeholder={registerShopDemo.address}
            onChange={(event) => setAddress(event.target.value)}
            aria-invalid={Boolean(errorFor("address")) || undefined}
            aria-describedby={errorFor("address") ? "shop-address-error" : undefined}
            className="w-full resize-none bg-transparent text-body-lg font-semibold leading-[21px] text-ink-900 outline-none placeholder:text-ink-400"
          />
        </div>
        <p className="text-micro font-medium text-ink-400">
          Buyers see this on your shop page.
        </p>
        {errorFor("address") && (
          <p id="shop-address-error" role="alert" className="text-caption font-medium text-danger-600">
            {errorFor("address")}
          </p>
        )}
      </div>

      <ShopLocation />

      <div className="flex flex-col gap-2">
        <RequiredLabel htmlFor="shop-photo">Shop photo</RequiredLabel>
        <label
          htmlFor="shop-photo"
          className={`flex cursor-pointer items-center gap-3 rounded-btn border-[1.5px] border-dashed p-4 ${
            errorFor("shopPhoto")
              ? "border-danger-500 bg-danger-100"
              : "border-brand-500 bg-brand-50"
          } focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-700`}
        >
          <input
            id="shop-photo"
            name="shopPhoto"
            type="file"
            accept={SHOP_PHOTO_ACCEPT}
            onChange={(event) => setPhotoName(event.target.files?.[0]?.name ?? "")}
            aria-invalid={Boolean(errorFor("shopPhoto")) || undefined}
            className="sr-only"
          />
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white">
            <Image
              src="/icons/register-shop/camera.svg"
              alt=""
              width={20}
              height={20}
            />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-body font-bold text-brand-700">
              {photoName || "Add a shop photo"}
            </span>
            <span className="text-micro font-medium text-ink-600">
              Your shop front or sign
            </span>
          </span>
        </label>
        <p className="text-micro font-medium text-ink-400">
          Buyers see it on your shop page. Our team uses it to check your shop is real.
        </p>
        {errorFor("shopPhoto") && (
          <p role="alert" className="text-caption font-medium text-danger-600">
            {errorFor("shopPhoto")}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <RequiredLabel htmlFor="shop-phone">Contact phone</RequiredLabel>
        <input
          id="shop-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder={registerShopDemo.phonePlaceholder}
          aria-invalid={Boolean(errorFor("phone")) || undefined}
          aria-describedby={errorFor("phone") ? "shop-phone-error" : undefined}
          className={`${inputClasses} ${
            errorFor("phone")
              ? "border-danger-500 focus-visible:outline-danger-500"
              : "border-ink-200 focus-visible:outline-brand-700"
          }`}
        />
        <p className="text-micro font-medium text-ink-400">
          Only for our team to verify your shop. Buyers won’t see it.
        </p>
        {errorFor("phone") && (
          <p id="shop-phone-error" role="alert" className="text-caption font-medium text-danger-600">
            {errorFor("phone")}
          </p>
        )}
      </div>

      {error && !error.field && (
        <p
          role="alert"
          className="rounded-xl bg-danger-100 px-3.5 py-2.5 text-body-sm font-semibold text-danger-600"
        >
          {error.message}
        </p>
      )}

      <div className="fixed inset-x-0 bottom-0 z-10 flex flex-col gap-2 border-t border-ink-200 bg-white px-4 pt-3 pb-[calc(28px+env(safe-area-inset-bottom))] lg:static lg:z-auto lg:border-0 lg:bg-transparent lg:p-0 lg:pt-2">
        <button
          type="submit"
          disabled={pending}
          className={`w-full rounded-btn bg-brand-600 px-4 py-3.75 text-button font-extrabold text-white hover:bg-brand-700 disabled:opacity-50 ${focusClasses}`}
        >
          {pending ? "Submitting…" : "Submit for review"}
        </button>
        <p className="text-center text-micro font-medium text-ink-400">
          Usually approved within 1 day
        </p>
      </div>
    </form>
  );
}
