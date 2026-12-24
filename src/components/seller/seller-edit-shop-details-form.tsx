"use client";

import Image from "next/image";
import { useActionState, useEffect, useState, type ReactNode } from "react";
import { submitShopDetails } from "@/app/(seller)/seller/profile/edit-shop-details/actions";
import {
  initialEditShopDetailsState,
  SHOP_PHOTO_ACCEPT,
  shopTypes,
  type ShopDetailsForEdit,
  type ShopTypeSlug,
} from "@/lib/seller/form-shared";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";
const inputClasses =
  "w-full rounded-btn border-[1.5px] bg-white p-3.5 text-body-lg font-semibold text-ink-900 outline-none placeholder:text-ink-400";

function RequiredLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="flex gap-1 text-body-sm font-bold text-ink-900">
      {children}
      <span className="text-danger-500" aria-hidden="true">
        *
      </span>
    </label>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="text-caption font-medium text-danger-600">
      {children}
    </p>
  );
}

/** Figma "Seller · Edit shop details" form. */
export function SellerEditShopDetailsForm({ initial }: { initial: ShopDetailsForEdit }) {
  const [state, formAction, pending] = useActionState(
    submitShopDetails,
    initialEditShopDetailsState,
  );
  // Start from the shop's saved details (not the design's example values).
  const [shopName, setShopName] = useState(initial.shopName);
  const [shopType, setShopType] = useState<ShopTypeSlug>(initial.shopType);
  const [address, setAddress] = useState(initial.address);
  const [phone, setPhone] = useState(initial.phone);
  const [photoName, setPhotoName] = useState("");
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  // A newly picked file wins; otherwise show the stored photo.
  const shownPhoto = photoPreviewUrl ?? initial.photoUrl;

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    };
  }, [photoPreviewUrl]);

  const error = state.status === "error" ? state : null;
  const errorFor = (field: NonNullable<typeof error>["field"]) =>
    error && error.field === field ? error.message : null;

  return (
    <form
      action={formAction}
      noValidate
      className="flex flex-col gap-[18px] pb-[calc(150px+env(safe-area-inset-bottom))] lg:pb-0"
    >
      {state.status === "submitted" && (
        <p
          role="status"
          className="rounded-xl bg-brand-100 px-3.5 py-3 text-body-sm font-semibold text-brand-700"
        >
          Changes saved. Name or photo changes may be reviewed by our team.
        </p>
      )}

      <div className="flex flex-col gap-2">
        <RequiredLabel htmlFor="shop-name">Shop name</RequiredLabel>
        <input
          id="shop-name"
          name="shopName"
          type="text"
          value={shopName}
          onChange={(event) => setShopName(event.target.value)}
          aria-invalid={Boolean(errorFor("shopName")) || undefined}
          aria-describedby={errorFor("shopName") ? "shop-name-error" : undefined}
          className={`${inputClasses} ${
            errorFor("shopName") ? "border-danger-500" : "border-ink-200 focus-visible:outline-brand-700"
          }`}
        />
        {errorFor("shopName") && <FieldError id="shop-name-error">{errorFor("shopName")}</FieldError>}
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="flex gap-1 text-body-sm font-bold text-ink-900">
          Shop type
          <span className="text-danger-500" aria-hidden="true">*</span>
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
        {errorFor("shopType") && <FieldError id="shop-type-error">{errorFor("shopType")}</FieldError>}
      </fieldset>

      <div className="flex flex-col gap-2">
        <RequiredLabel htmlFor="shop-address">Address</RequiredLabel>
        <div
          className={`flex rounded-btn border-[1.5px] bg-white p-3.5 ${
            errorFor("address") ? "border-danger-500" : "border-ink-200 focus-within:border-brand-600 focus-within:ring-1 focus-within:ring-brand-600"
          }`}
        >
          <textarea
            id="shop-address"
            name="address"
            rows={2}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            aria-invalid={Boolean(errorFor("address")) || undefined}
            aria-describedby={errorFor("address") ? "shop-address-error" : undefined}
            className="w-full resize-none bg-transparent text-body-lg font-semibold leading-[1.3125rem] text-ink-900 outline-none"
          />
        </div>
        <p className="text-micro font-medium text-ink-400">Buyers see this on your shop page.</p>
        {errorFor("address") && <FieldError id="shop-address-error">{errorFor("address")}</FieldError>}
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-body-sm font-bold text-ink-900">Shop photo</p>
        <label
          htmlFor="shop-photo"
          className={`relative flex min-h-[150px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-btn bg-brand-100 ${
            shownPhoto ? "p-0" : "gap-3 p-4"
          } ${errorFor("shopPhoto") ? "ring-2 ring-danger-500" : ""} focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-700`}
        >
          <input
            id="shop-photo"
            name="shopPhoto"
            type="file"
            accept={SHOP_PHOTO_ACCEPT}
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setPhotoName(file?.name ?? "");
              setPhotoPreviewUrl((current) => {
                if (current) URL.revokeObjectURL(current);
                return file ? URL.createObjectURL(file) : null;
              });
            }}
            aria-invalid={Boolean(errorFor("shopPhoto")) || undefined}
            aria-describedby={errorFor("shopPhoto") ? "shop-photo-error" : undefined}
            className="absolute inset-0 z-20 size-full cursor-pointer opacity-0"
          />
          {shownPhoto ? (
            <Image
              src={shownPhoto}
              alt={photoPreviewUrl ? "Selected shop photo preview" : "Current shop photo"}
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <>
              <Image src="/icons/edit-shop-details/image.svg" alt="" width={36} height={36} />
              <span className="max-w-full truncate px-4 text-caption font-semibold text-ink-600">
                Add a shop photo
              </span>
            </>
          )}
          <span className="absolute right-3 bottom-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-micro font-bold text-ink-900 shadow-sm">
            <Image src="/icons/edit-shop-details/camera.svg" alt="" width={14} height={14} />
            Change photo
          </span>
        </label>
        <p className="text-micro font-medium text-ink-400">
          {photoName
            ? `Selected: ${photoName}. Buyers see it on your shop page. Our team uses it to check your shop is real.`
            : "Buyers see it on your shop page. Our team uses it to check your shop is real."}
        </p>
        {errorFor("shopPhoto") && <FieldError id="shop-photo-error">{errorFor("shopPhoto")}</FieldError>}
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
          aria-invalid={Boolean(errorFor("phone")) || undefined}
          aria-describedby={errorFor("phone") ? "shop-phone-error" : undefined}
          className={`${inputClasses} ${errorFor("phone") ? "border-danger-500" : "border-ink-200 focus-visible:outline-brand-700"}`}
        />
        <p className="text-micro font-medium text-ink-400">
          Only for our team to verify your shop. Buyers won’t see it.
        </p>
        {errorFor("phone") && <FieldError id="shop-phone-error">{errorFor("phone")}</FieldError>}
      </div>

      {error && !error.field && (
        <p role="alert" className="rounded-xl bg-danger-100 px-3.5 py-2.5 text-body-sm font-semibold text-danger-600">
          {error.message}
        </p>
      )}

      <div className="fixed inset-x-0 bottom-0 z-10 flex flex-col gap-2 border-t border-ink-200 bg-white px-4 pt-3 pb-[calc(28px+env(safe-area-inset-bottom))] lg:static lg:z-auto lg:border-0 lg:bg-transparent lg:p-0 lg:pt-2">
        <button
          type="submit"
          disabled={pending}
          className={`w-full rounded-btn bg-brand-600 px-4 py-3.75 text-button font-extrabold text-white hover:bg-brand-700 disabled:opacity-50 ${focusClasses}`}
        >
          {pending ? "Saving…" : "Save changes"}
        </button>
        <p className="text-center text-micro font-medium text-ink-400">
          Address and type changes show to buyers right away
        </p>
      </div>
    </form>
  );
}
