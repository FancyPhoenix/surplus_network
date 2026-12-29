"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useState, type ReactNode } from "react";
import {
  deleteFoodListingAction,
  submitFoodEdit,
} from "@/app/(seller)/seller/edit-food/[id]/actions";
import {
  allergenOptions,
  FOOD_PHOTO_ACCEPT,
  formatKs,
  initialEditFoodState,
  OTHER_ALLERGENS_MAX,
  postFoodDemo,
  type AllergenSlug,
  type EditFoodState,
  type SellerEditFood,
  type SellingType,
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

/** Figma "Seller · Edit food" form, seeded from an existing listing. */
export function SellerEditFoodForm({ listing }: { listing: SellerEditFood }) {
  const [state, formAction, pending] = useActionState<EditFoodState, FormData>(
    submitFoodEdit,
    initialEditFoodState,
  );
  const [kind, setKind] = useState<SellingType>(listing.kind);
  const [name, setName] = useState(listing.name);
  const [expirationDate, setExpirationDate] = useState(listing.expirationDate);
  const [normalPrice, setNormalPrice] = useState(listing.normalPrice);
  const [yourPrice, setYourPrice] = useState(listing.yourPrice);
  const [safeToEat, setSafeToEat] = useState(listing.safeToEat);
  const [quantity, setQuantity] = useState(listing.quantity);
  const [pickupTime, setPickupTime] = useState(listing.pickupTime);
  const [selectedAllergens, setSelectedAllergens] = useState<AllergenSlug[]>([
    ...listing.allergens,
  ]);
  const [otherAllergens, setOtherAllergens] = useState(listing.otherAllergens);
  const [description, setDescription] = useState(listing.description);
  const [photoName, setPhotoName] = useState("");
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  // A newly picked file wins; otherwise show the stored photo.
  const shownPhoto = photoPreviewUrl ?? listing.photoUrl;

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    };
  }, [photoPreviewUrl]);

  if (state.status === "saved") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-card border border-ink-200 bg-white p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-brand-100">
          <Image src="/icons/edit-food/tick.svg" alt="" width={24} height={24} />
        </span>
        <h2 className="text-title font-extrabold text-ink-900">Changes saved</h2>
        <p className="text-body-sm font-medium text-ink-600">
          {state.kind === "free"
            ? "Your free food listing is updated."
            : "Buyers see the new price and details right away."}
        </p>
        <Link
          href="/seller/shop-owner-home"
          className={`rounded-btn bg-brand-600 px-4 py-3 text-body font-bold text-white hover:bg-brand-700 ${focusClasses}`}
        >
          Back to home
        </Link>
      </div>
    );
  }

  const error = state.status === "error" ? state : null;
  const errorFor = (field: NonNullable<typeof error>["field"]) =>
    error && error.field === field ? error.message : null;
  const normal = Number(normalPrice.replace(/\D/g, ""));
  const price = Number(yourPrice.replace(/\D/g, ""));
  const savingsLabel =
    kind === "discount" && normal > 0 && price > 0 && price < normal
      ? `${Math.round(((normal - price) / normal) * 100)}% off — buyers save ${(normal - price).toLocaleString("en-US")} Ks`
      : null;

  const toggleAllergen = (slug: AllergenSlug) => {
    setSelectedAllergens((current) => {
      if (current.includes(slug)) return current.filter((item) => item !== slug);
      return slug === "none" ? [slug] : [...current.filter((item) => item !== "none"), slug];
    });
  };

  return (
    <>
      <form id="delete-listing-form" action={deleteFoodListingAction}>
        <input type="hidden" name="listingId" value={listing.id} />
      </form>

      <form
        action={formAction}
        onSubmit={(event) => {
          // Submitting by hand skips React's form reset, which would drop the
          // chosen photo whenever another field has an error.
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          startTransition(() => formAction(data));
        }}
        noValidate
        className="flex flex-col gap-[18px] pb-[calc(150px+env(safe-area-inset-bottom))] lg:pb-0"
      >
        <input type="hidden" name="listingId" value={listing.id} />

        <div className="flex items-center gap-2 rounded-[12px] bg-brand-100 px-3.5 py-2.5">
          <Image src="/icons/edit-food/ellipse.svg" alt="" width={8} height={8} />
          <p className="text-caption font-bold text-brand-700">{listing.statusLine}</p>
        </div>

        <div className="flex flex-col gap-2">
          <RequiredLabel htmlFor="edit-food-photo">Photo</RequiredLabel>
          <label
            htmlFor="edit-food-photo"
            className={`relative flex min-h-[170px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[16px] bg-brand-100 ${
              shownPhoto ? "p-0" : "gap-2 px-4 py-5"
            } ${errorFor("photo") ? "ring-2 ring-danger-500" : ""} focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-700`}
          >
            <input
              id="edit-food-photo"
              name="photo"
              type="file"
              accept={FOOD_PHOTO_ACCEPT}
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                setPhotoName(file?.name ?? "");
                setPhotoPreviewUrl((current) => {
                  if (current) URL.revokeObjectURL(current);
                  return file ? URL.createObjectURL(file) : null;
                });
              }}
              aria-invalid={Boolean(errorFor("photo")) || undefined}
              aria-describedby={errorFor("photo") ? "edit-food-photo-error" : undefined}
              className="absolute inset-0 z-20 size-full cursor-pointer opacity-0"
            />
            {shownPhoto ? (
              <Image
                src={shownPhoto}
                alt={photoPreviewUrl ? "Selected food photo preview" : "Current food photo"}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <>
                <span className="flex size-10 items-center justify-center rounded-[14px] bg-white">
                  <Image src="/icons/edit-food/image.svg" alt="" width={22} height={22} />
                </span>
                <span className="max-w-full truncate px-3 text-body font-bold text-brand-700">
                  {photoName || "Add a photo"}
                </span>
              </>
            )}
            <span className="absolute right-3 bottom-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-micro font-bold text-ink-900 shadow-sm">
              <Image src="/icons/edit-food/camera.svg" alt="" width={14} height={14} />
              Change photo
            </span>
          </label>
          <p className="text-micro font-medium text-ink-400">
            {photoName ? `Selected: ${photoName}. Buyers see it on the food page.` : "Buyers see it on the food page."}
          </p>
          {errorFor("photo") && <FieldError id="edit-food-photo-error">{errorFor("photo")}</FieldError>}
        </div>

        <div className="flex flex-col gap-2">
          <RequiredLabel htmlFor="edit-food-name">Food name</RequiredLabel>
          <input
            id="edit-food-name"
            name="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(errorFor("name")) || undefined}
            aria-describedby={errorFor("name") ? "edit-food-name-error" : undefined}
            className={`${inputClasses} ${errorFor("name") ? "border-danger-500" : "border-ink-200"}`}
          />
          {errorFor("name") && <FieldError id="edit-food-name-error">{errorFor("name")}</FieldError>}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="edit-food-expiration-date" className="text-body-sm font-bold text-ink-900">
            Expiration date <span className="text-body-sm font-medium text-ink-400">(optional)</span>
          </label>
          <input
            id="edit-food-expiration-date"
            name="expirationDate"
            type="date"
            value={expirationDate}
            onChange={(event) => setExpirationDate(event.target.value)}
            aria-invalid={Boolean(errorFor("expirationDate")) || undefined}
            aria-describedby={errorFor("expirationDate") ? "edit-food-expiration-date-error" : undefined}
            className={`${inputClasses} ${errorFor("expirationDate") ? "border-danger-500" : "border-ink-200"}`}
          />
          <p className="text-micro font-medium text-ink-400">
            Best-before date, if the food has one. Shown to buyers.
          </p>
          {errorFor("expirationDate") && (
            <FieldError id="edit-food-expiration-date-error">{errorFor("expirationDate")}</FieldError>
          )}
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="flex gap-1 text-body-sm font-bold text-ink-900">
            Selling at a discount or giving it free?
            <span className="text-danger-500" aria-hidden="true">
              *
            </span>
          </legend>
          <input type="hidden" name="kind" value={kind} />
          <div className="grid grid-cols-2 gap-1 rounded-btn border border-ink-200 bg-white p-1">
            {(["discount", "free"] as const).map((option) => {
              const active = kind === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setKind(option)}
                  className={`rounded-[11px] px-2 py-2.75 text-body font-bold ${
                    active ? "bg-brand-600 text-white" : "text-ink-600 hover:bg-ink-100"
                  } ${focusClasses}`}
                >
                  {option === "discount" ? "Discount" : "Free"}
                </button>
              );
            })}
          </div>
        </fieldset>

        {kind === "discount" ? (
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <RequiredLabel htmlFor="edit-normal-price">Normal price</RequiredLabel>
                <div
                  className={`flex items-center justify-between rounded-btn border-[1.5px] bg-white p-3.5 ${
                    errorFor("normalPrice") ? "border-danger-500" : "border-ink-200"
                  }`}
                >
                  <input
                    id="edit-normal-price"
                    name="normalPrice"
                    type="text"
                    inputMode="numeric"
                    value={normalPrice}
                    onChange={(event) => setNormalPrice(formatKs(event.target.value))}
                    aria-invalid={Boolean(errorFor("normalPrice")) || undefined}
                    aria-describedby={errorFor("normalPrice") ? "edit-normal-price-error" : undefined}
                    className="min-w-0 flex-1 bg-transparent text-body-lg font-bold text-ink-900 outline-none"
                  />
                  <span className="text-body-sm font-semibold text-ink-400">Ks</span>
                </div>
                {errorFor("normalPrice") && (
                  <FieldError id="edit-normal-price-error">{errorFor("normalPrice")}</FieldError>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <RequiredLabel htmlFor="edit-your-price">Your price</RequiredLabel>
                <div
                  className={`flex items-center justify-between rounded-btn border-2 bg-white p-3.5 ${
                    errorFor("yourPrice") ? "border-danger-500" : "border-brand-600"
                  }`}
                >
                  <input
                    id="edit-your-price"
                    name="yourPrice"
                    type="text"
                    inputMode="numeric"
                    value={yourPrice}
                    onChange={(event) => setYourPrice(formatKs(event.target.value))}
                    aria-invalid={Boolean(errorFor("yourPrice")) || undefined}
                    aria-describedby={errorFor("yourPrice") ? "edit-your-price-error" : undefined}
                    className="min-w-0 flex-1 bg-transparent text-body-lg font-bold text-ink-900 outline-none"
                  />
                  <span className="text-body-sm font-semibold text-ink-400">Ks</span>
                </div>
                {errorFor("yourPrice") && (
                  <FieldError id="edit-your-price-error">{errorFor("yourPrice")}</FieldError>
                )}
              </div>
            </div>
            {savingsLabel && (
              <p className="w-fit rounded-full bg-brand-100 px-2.5 py-1 text-caption font-bold text-brand-700">
                {savingsLabel}
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2.5 rounded-btn bg-brand-100 px-3.5 py-3">
              <Image src="/icons/post-food/gift.svg" alt="" width={20} height={20} />
              <div className="flex flex-col gap-0.5">
                <p className="text-body font-extrabold text-brand-700">Free for anyone nearby</p>
                <p className="text-caption font-medium text-ink-600">
                  Buyers pay nothing. Great for food banks, students and families.
                </p>
              </div>
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className="flex gap-1 text-body-sm font-bold text-ink-900">
                Food safety
                <span className="text-danger-500" aria-hidden="true">
                  *
                </span>
              </legend>
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-[16px] border-2 bg-white p-3.5 ${
                  errorFor("safeToEat") ? "border-danger-500" : "border-brand-600"
                } focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-700`}
              >
                <input
                  type="checkbox"
                  name="safeToEat"
                  value="yes"
                  checked={safeToEat}
                  onChange={(event) => setSafeToEat(event.target.checked)}
                  aria-invalid={Boolean(errorFor("safeToEat")) || undefined}
                  aria-describedby={errorFor("safeToEat") ? "edit-safe-to-eat-error" : undefined}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex size-6 shrink-0 items-center justify-center rounded-[7px] ${
                    safeToEat ? "bg-brand-600" : "border border-ink-200 bg-white"
                  }`}
                >
                  {safeToEat && (
                    <Image src="/icons/edit-food/tick.svg" alt="" width={15} height={15} />
                  )}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-body font-extrabold text-ink-900">
                    I confirm this food is safe to eat
                  </span>
                  <span className="text-caption font-medium text-ink-600">
                    It is fresh, stored properly and still within its safe time.
                  </span>
                </span>
              </label>
              {errorFor("safeToEat") && (
                <FieldError id="edit-safe-to-eat-error">{errorFor("safeToEat")}</FieldError>
              )}
            </fieldset>
          </>
        )}

        <div className="flex flex-col gap-2">
          <RequiredLabel htmlFor="edit-quantity">Quantity</RequiredLabel>
          <div
            className={`flex items-center justify-between rounded-btn border-[1.5px] bg-white py-2.5 pr-3 pl-3.5 ${
              errorFor("quantity") ? "border-danger-500" : "border-ink-200"
            }`}
          >
            <span className="text-body font-semibold text-ink-600">
              {postFoodDemo[kind].quantityLabel}
            </span>
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                className={`flex size-9 items-center justify-center rounded-[10px] bg-ink-100 disabled:opacity-40 ${focusClasses}`}
              >
                <Image src="/icons/edit-food/minus.svg" alt="" width={18} height={18} />
              </button>
              <span aria-live="polite" className="text-h3 font-extrabold text-ink-900">
                {quantity}
              </span>
              <input type="hidden" name="quantity" value={quantity} />
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= 99}
                onClick={() => setQuantity((current) => Math.min(99, current + 1))}
                className={`flex size-9 items-center justify-center rounded-[10px] bg-brand-600 disabled:opacity-50 ${focusClasses}`}
              >
                <Image src="/icons/edit-food/plus.svg" alt="" width={18} height={18} />
              </button>
            </div>
          </div>
          {errorFor("quantity") && (
            <FieldError id="edit-quantity-error">{errorFor("quantity")}</FieldError>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <RequiredLabel htmlFor="edit-pickup-time">Pick up by</RequiredLabel>
          <div
            className={`flex items-center gap-2.5 rounded-btn border-[1.5px] bg-white p-3.5 ${
              errorFor("pickupTime") ? "border-danger-500" : "border-ink-200"
            }`}
          >
            <Image src="/icons/edit-food/clock.svg" alt="" width={18} height={18} />
            <input
              id="edit-pickup-time"
              name="pickupTime"
              type="datetime-local"
              value={pickupTime}
              onChange={(event) => setPickupTime(event.target.value)}
              aria-invalid={Boolean(errorFor("pickupTime")) || undefined}
              aria-describedby={errorFor("pickupTime") ? "edit-pickup-time-error" : undefined}
              className="min-w-0 flex-1 bg-transparent text-body-lg font-semibold text-ink-900 outline-none"
            />
          </div>
          <p className="text-micro font-medium text-ink-400">
            Myanmar time. The item disappears from the app at this time.
          </p>
          {errorFor("pickupTime") && (
            <FieldError id="edit-pickup-time-error">{errorFor("pickupTime")}</FieldError>
          )}
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="flex gap-1 text-body-sm font-bold text-ink-900">
            Allergen note
            <span className="text-danger-500" aria-hidden="true">
              *
            </span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {allergenOptions.map(({ slug, label }) => {
              const active = selectedAllergens.includes(slug);
              return (
                <button
                  key={slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleAllergen(slug)}
                  className={`flex items-center gap-1 rounded-full border px-3 py-1.75 text-caption ${
                    active
                      ? "border-warn-500 bg-warn-100 font-bold text-warn-500"
                      : "border-ink-200 bg-white font-semibold text-ink-600 hover:bg-ink-100"
                  } ${focusClasses}`}
                >
                  {active && <Image src="/icons/edit-food/tick.svg" alt="" width={12} height={12} />}
                  {label}
                </button>
              );
            })}
          </div>
          {selectedAllergens.map((slug) => (
            <input key={slug} type="hidden" name="allergens" value={slug} />
          ))}
          <input
            id="edit-other-allergens"
            name="otherAllergens"
            type="text"
            maxLength={OTHER_ALLERGENS_MAX}
            value={otherAllergens}
            onChange={(event) => setOtherAllergens(event.target.value)}
            placeholder="Other allergens, separated by commas (optional)"
            className={`${inputClasses} placeholder:text-ink-400 ${
              errorFor("allergens") ? "border-danger-500" : "border-ink-200"
            }`}
          />
          <p className="text-micro font-medium text-ink-400">
            Pick “None known” if there are none. Shown to buyers on the food page.
          </p>
          {errorFor("allergens") && (
            <FieldError id="edit-allergens-error">{errorFor("allergens")}</FieldError>
          )}
        </fieldset>

        <div className="flex flex-col gap-2">
          <label htmlFor="edit-description" className="text-body-sm font-bold text-ink-900">
            Description <span className="text-body-sm font-medium text-ink-400">(optional)</span>
          </label>
          <textarea
            id="edit-description"
            name="description"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={postFoodDemo.descriptionPlaceholder}
            className={`${inputClasses} min-h-21 resize-none border-ink-200`}
          />
        </div>

        {error && !error.field && (
          <p role="alert" className="rounded-xl bg-danger-100 px-3.5 py-2.5 text-body-sm font-semibold text-danger-600">
            {error.message}
          </p>
        )}

        <button
          type="submit"
          form="delete-listing-form"
          onClick={(event) => {
            if (!window.confirm("Delete this listing? This cannot be undone.")) {
              event.preventDefault();
            }
          }}
          className={`flex items-center justify-center gap-2 self-start rounded-btn px-3 py-2 text-body-sm font-bold text-danger-500 hover:bg-danger-100 ${focusClasses}`}
        >
          <Image src="/icons/edit-food/trash.svg" alt="" width={16} height={16} />
          Delete this listing
        </button>

        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-ink-200 bg-white px-4 pt-3 pb-[calc(28px+env(safe-area-inset-bottom))] lg:static lg:z-auto lg:border-0 lg:bg-transparent lg:p-0 lg:pt-2">
          <button
            type="submit"
            disabled={pending}
            className={`w-full rounded-btn bg-brand-600 px-4 py-3.75 text-button font-extrabold text-white hover:bg-brand-700 disabled:opacity-50 ${focusClasses}`}
          >
            {pending ? "Saving…" : "Save changes"}
          </button>
          <p className="text-center text-micro font-medium text-ink-400">
            Buyers see the changes right away
          </p>
        </div>
      </form>
    </>
  );
}
