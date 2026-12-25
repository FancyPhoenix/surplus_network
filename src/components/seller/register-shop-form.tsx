"use client";

import { Camera, ChevronLeft, ClipboardCheck, Phone, ShieldCheck, Store, Users, UtensilsCrossed } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { submitShopRegistration } from "@/app/(seller)/seller/register-shop/actions";
import {
  initialRegisterShopState,
  isShopPhoto,
  registerShopDemo,
  shopTypes,
  SHOP_PHOTO_ACCEPT,
  type RegisterShopState,
  type ShopTypeSlug,
} from "@/lib/seller/form-shared";
import { ShopLocation } from "./shop-location";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";
const inputClasses =
  "w-full rounded-btn border-[1.5px] bg-white p-3.5 text-body-lg font-semibold text-ink-900 outline-none placeholder:text-ink-400";
const PHONE_PATTERN = /^[0-9+\s-]{6,20}$/;

type Field = NonNullable<RegisterShopState["field"]>;
type FormStep = 1 | 2 | 3;
type Step = "intro" | FormStep;

/** The form, split into three short steps so it never feels like one long form. */
const STEPS: Record<FormStep, { title: string; short: string; hint: string }> = {
  1: { title: "About your shop", short: "Your shop", hint: "So buyers know who you are." },
  2: { title: "Where buyers find you", short: "Address", hint: "Buyers see your address on your shop page." },
  3: { title: "Help us check your shop", short: "Photo & phone", hint: "Our team checks every shop so buyers can trust it." },
};

/** Steps live in the URL (?step=1..3), so the phone's back button walks back through them. */
function parseStep(value: string | null): Step {
  return value === "1" || value === "2" || value === "3" ? (Number(value) as FormStep) : "intro";
}

/** Position in the history built up by the flow: welcome is 0, step n is n. */
const indexOf = (step: Step) => (step === "intro" ? 0 : step);

/** Which step holds each field, to jump back when the server finds a problem. */
const STEP_OF_FIELD: Record<Field, FormStep> = {
  shopName: 1,
  shopType: 1,
  address: 2,
  shopPhoto: 3,
  phone: 3,
};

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

function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="text-caption font-medium text-danger-600">
      {children}
    </p>
  );
}

/** Welcome screen: what setup involves, how long it takes and what happens next. */
function Intro({ inviteCount, onStart }: { inviteCount: number; onStart: () => void }) {
  const steps = [
    {
      icon: ClipboardCheck,
      title: "Tell us about your shop",
      detail: "Name, type, address and a photo. About 2 minutes.",
    },
    {
      icon: ShieldCheck,
      title: "We check it’s a real shop",
      detail: "Our team reviews every new shop, usually within 1 day.",
    },
    {
      icon: UtensilsCrossed,
      title: "Start posting extra food",
      detail: "Buyers nearby see it and come to pick it up.",
    },
  ];

  return (
    <div className="flex flex-col gap-6 pb-[calc(140px+env(safe-area-inset-bottom))] lg:pb-0">
      <div className="flex flex-col items-center gap-3 pt-2 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
          <Store aria-hidden="true" className="size-8" strokeWidth={2.2} />
        </span>
        <h2 className="text-h3 font-extrabold text-ink-900">Welcome! Let’s set up your shop</h2>
        <p className="max-w-[420px] text-body-sm font-medium text-ink-600">
          Sell or give away extra food before it goes to waste, and reach buyers near you.
        </p>
      </div>

      <ol className="flex flex-col gap-3" aria-label="How it works">
        {steps.map(({ icon: Icon, title, detail }, index) => (
          <li key={title} className="flex items-start gap-3 rounded-card border border-ink-200 bg-white p-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Icon aria-hidden="true" className="size-5" strokeWidth={2.2} />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-body font-extrabold text-ink-900">
                <span className="sr-only">Step {index + 1}: </span>
                {title}
              </span>
              <span className="text-caption font-medium text-ink-600">{detail}</span>
            </span>
          </li>
        ))}
      </ol>

      <section className="flex flex-col gap-2.5 rounded-card bg-brand-50 p-4" aria-labelledby="have-ready">
        <h3 id="have-ready" className="text-body-sm font-extrabold text-brand-700">
          Have these ready
        </h3>
        <p className="flex items-center gap-2.5 text-body-sm font-semibold text-ink-900">
          <Camera aria-hidden="true" className="size-4.5 shrink-0 text-brand-600" />
          A photo of your shop front or sign
        </p>
        <p className="flex items-center gap-2.5 text-body-sm font-semibold text-ink-900">
          <Phone aria-hidden="true" className="size-4.5 shrink-0 text-brand-600" />
          A phone number our team can call
        </p>
      </section>

      {inviteCount > 0 && (
        <Link
          href="/seller/invites"
          className={`flex items-center gap-3 rounded-card border border-ink-200 bg-white p-3.5 hover:border-brand-500 ${focusClasses}`}
        >
          <Users aria-hidden="true" className="size-5 shrink-0 text-brand-600" />
          <span className="flex min-w-0 flex-col">
            <span className="text-body-sm font-extrabold text-ink-900">
              {inviteCount === 1 ? "You’re invited to a shop’s team" : `You’re invited to ${inviteCount} shops’ teams`}
            </span>
            <span className="text-caption font-medium text-ink-600">
              Working at a shop that’s already on Surplus? Join it instead.
            </span>
          </span>
        </Link>
      )}

      <div className="fixed inset-x-0 bottom-0 z-10 flex flex-col gap-2 border-t border-ink-200 bg-white px-4 pt-3 pb-[calc(28px+env(safe-area-inset-bottom))] lg:static lg:z-auto lg:border-0 lg:bg-transparent lg:p-0">
        <button
          type="button"
          onClick={onStart}
          className={`w-full rounded-btn bg-brand-600 px-4 py-3.75 text-button font-extrabold text-white hover:bg-brand-700 ${focusClasses}`}
        >
          Let’s start
        </button>
        <p className="text-center text-micro font-medium text-ink-400">
          Free to join · You can change details later
        </p>
        <p className="text-center text-micro font-medium text-ink-400">
          By registering, you agree to the{" "}
          <Link
            href="/terms#shops"
            className={`font-bold text-brand-700 underline hover:text-brand-600 ${focusClasses}`}
          >
            Shop Terms & Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

/** Progress for the three form steps; finished steps can be tapped to go back to them. */
function Progress({ step, onJump }: { step: FormStep; onJump: (target: FormStep) => void }) {
  return (
    <nav aria-label="Shop setup steps" className="flex flex-col gap-2">
      <p className="text-caption font-bold text-brand-700">Step {step} of 3</p>
      <ol className="flex gap-1.5">
        {([1, 2, 3] as const).map((n) => {
          const bar = (
            <>
              <span className={`h-1.5 w-full rounded-full ${n <= step ? "bg-brand-600" : "bg-ink-200"}`} />
              <span
                className={`text-micro ${n === step ? "font-extrabold text-ink-900" : n < step ? "font-bold text-brand-700" : "font-semibold text-ink-400"}`}
              >
                {STEPS[n].short}
              </span>
            </>
          );
          return (
            <li key={n} className="flex-1">
              {n < step ? (
                <button
                  type="button"
                  onClick={() => onJump(n)}
                  aria-label={`Go back to step ${n}: ${STEPS[n].title}`}
                  className={`group flex w-full flex-col gap-1.5 rounded-md text-left [&>span:last-child]:group-hover:underline ${focusClasses}`}
                >
                  {bar}
                </button>
              ) : (
                <div className="flex flex-col gap-1.5" aria-current={n === step ? "step" : undefined}>
                  {bar}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Seller onboarding: a welcome screen, then the Figma "Register shop" fields
 * in three short steps. It is still one form posting to the same server
 * action, so steps that are not showing stay mounted (hidden), and their
 * values, the chosen photo and the location are all submitted together.
 */
export function RegisterShopFlow({ inviteCount = 0 }: { inviteCount?: number }) {
  const [state, formAction, pending] = useActionState(submitShopRegistration, initialRegisterShopState);
  const router = useRouter();
  const step = parseStep(useSearchParams().get("step"));
  // Controlled so values survive moving between steps and server errors.
  const [shopName, setShopName] = useState("");
  const [shopType, setShopType] = useState<ShopTypeSlug>("bakery");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [clientError, setClientError] = useState<{ field: Field; message: string } | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Errors from an earlier step are cleared when the step changes (also via the back button).
  const [seenStep, setSeenStep] = useState(step);
  if (step !== seenStep) {
    setSeenStep(step);
    setClientError(null);
  }

  // Typed values don't survive a reload, so a reload starts again at the welcome screen.
  // This runs before Next.js tracks native history calls, so it goes through the router.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("step")) {
      router.replace(window.location.pathname, { scroll: false });
    }
  }, [router]);

  // A server error goes back to the step holding that field (sending only happens on step 3).
  useEffect(() => {
    if (state.status !== "error" || !state.field) return;
    const target = STEP_OF_FIELD[state.field];
    if (target < 3) window.history.go(target - 3);
  }, [state]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    };
  }, [photoPreviewUrl]);

  // Each step starts at the top, with focus on its heading so screen readers announce it.
  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (step !== "intro") headingRef.current?.focus();
  }, [step]);

  const serverError = state.status === "error" ? state : null;
  const errorFor = (field: Field) =>
    clientError?.field === field
      ? clientError.message
      : !clientError && serverError?.field === field
        ? serverError.message
        : null;

  /** Checks the fields of one step, so mistakes show where they were made. */
  function validate(current: FormStep): { field: Field; message: string } | null {
    if (current === 1 && !shopName.trim()) return { field: "shopName", message: "Enter your shop name." };
    if (current === 2 && !address.trim()) return { field: "address", message: "Enter your shop address." };
    if (current === 3) {
      if (!photo) return { field: "shopPhoto", message: "Add a photo of your shop front or sign." };
      if (!isShopPhoto(photo)) return { field: "shopPhoto", message: "Use a JPEG, PNG or WebP photo under 4 MB." };
      if (!PHONE_PATTERN.test(phone.trim())) return { field: "phone", message: "Enter a phone number our team can call." };
    }
    return null;
  }

  /** Forward: a new history entry, so the back button returns here. */
  function goForward(next: FormStep) {
    setClientError(null);
    window.history.pushState(null, "", `?step=${next}`);
  }

  /** Back to an earlier step, through history, so the browser's back and forward stay in step. */
  function goBack(target: Step) {
    const distance = indexOf(step) - indexOf(target);
    if (distance > 0) window.history.go(-distance);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (step === "intro") {
      event.preventDefault();
      return;
    }
    const problem = validate(step);
    if (problem) {
      event.preventDefault();
      setClientError(problem);
      return;
    }
    // Enter on steps 1–2 continues instead of submitting the whole form.
    if (step !== 3) {
      event.preventDefault();
      goForward((step + 1) as FormStep);
    }
  }

  const previous: Step | null = step === "intro" ? null : step === 1 ? "intro" : ((step - 1) as FormStep);
  const back = previous === null ? null : () => goBack(previous);

  return (
    <div className="min-h-screen bg-ink-100">
      <header className="border-b border-ink-200 bg-white">
        <div className="page-container flex items-center gap-3 py-3.5">
          {back ? (
            <button
              type="button"
              onClick={back}
              aria-label={step === 1 ? "Back to the welcome screen" : "Back to the previous step"}
              className={`flex size-9 shrink-0 items-center justify-center rounded-full bg-ink-100 hover:bg-ink-200 lg:size-10 lg:rounded-xl ${focusClasses}`}
            >
              <ChevronLeft aria-hidden="true" className="size-5 text-ink-900" />
            </button>
          ) : (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-700 lg:size-10">
              <Image src="/icons/register-shop/store.svg" alt="" width={20} height={20} />
            </span>
          )}
          <h1 className="text-title font-extrabold text-ink-900 lg:text-[1.0625rem]">Set up your shop</h1>
        </div>
      </header>

      <div className="page-container pt-5 pb-16 lg:pt-10">
        <div className="lg:mx-auto lg:w-full lg:max-w-[720px] lg:rounded-dialog lg:border lg:border-ink-200 lg:bg-white lg:p-8">
          {step === "intro" && <Intro inviteCount={inviteCount} onStart={() => goForward(1)} />}

          <form
            action={formAction}
            onSubmit={handleSubmit}
            noValidate
            hidden={step === "intro"}
            className="flex flex-col gap-[18px] pb-[calc(140px+env(safe-area-inset-bottom))] lg:pb-0"
          >
            {step !== "intro" && (
              <>
                <Progress step={step} onJump={goBack} />
                <div className="flex flex-col gap-1">
                  <h2 ref={headingRef} tabIndex={-1} className="text-h3 font-extrabold text-ink-900 outline-none">
                    {STEPS[step].title}
                  </h2>
                  <p className="text-body-sm font-medium text-ink-600">{STEPS[step].hint}</p>
                </div>
              </>
            )}

            {/* Step 1: name and type */}
            <div hidden={step !== 1} className="flex flex-col gap-[18px]">
              <div className="flex flex-col gap-2">
                <RequiredLabel htmlFor="shop-name">Shop name</RequiredLabel>
                <input
                  id="shop-name"
                  name="shopName"
                  type="text"
                  autoComplete="organization"
                  value={shopName}
                  placeholder={`e.g. ${registerShopDemo.shopName}`}
                  onChange={(event) => setShopName(event.target.value)}
                  aria-invalid={Boolean(errorFor("shopName")) || undefined}
                  aria-describedby={errorFor("shopName") ? "shop-name-error" : undefined}
                  className={`${inputClasses} ${
                    errorFor("shopName")
                      ? "border-danger-500 focus-visible:outline-danger-500"
                      : "border-ink-200 focus-visible:outline-brand-700"
                  }`}
                />
                {errorFor("shopName") && <FieldError id="shop-name-error">{errorFor("shopName")}</FieldError>}
              </div>

              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 flex gap-1 text-body-sm font-bold text-ink-900">
                  What kind of shop is it?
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
                {errorFor("shopType") && <FieldError>{errorFor("shopType")}</FieldError>}
              </fieldset>
            </div>

            {/* Step 2: address and optional location */}
            <div hidden={step !== 2} className="flex flex-col gap-[18px]">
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
                    autoComplete="street-address"
                    value={address}
                    placeholder={`e.g. ${registerShopDemo.address}`}
                    onChange={(event) => setAddress(event.target.value)}
                    aria-invalid={Boolean(errorFor("address")) || undefined}
                    aria-describedby={errorFor("address") ? "shop-address-error" : "shop-address-hint"}
                    className="w-full resize-none bg-transparent text-body-lg font-semibold leading-[1.3125rem] text-ink-900 outline-none placeholder:text-ink-400"
                  />
                </div>
                <p id="shop-address-hint" className="text-micro font-medium text-ink-400">
                  Street, township and city, so buyers can find you.
                </p>
                {errorFor("address") && <FieldError id="shop-address-error">{errorFor("address")}</FieldError>}
              </div>

              <ShopLocation />
              <p className="-mt-2 text-micro font-medium text-ink-400">
                Not at your shop right now? Skip this. You can set it later from your dashboard, but you’ll
                need it before you post food.
              </p>
            </div>

            {/* Step 3: photo and phone, for verification */}
            <div hidden={step !== 3} className="flex flex-col gap-[18px]">
              <div className="flex flex-col gap-2">
                <RequiredLabel htmlFor="shop-photo">Shop photo</RequiredLabel>
                <label
                  htmlFor="shop-photo"
                  className={`relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-btn border-[1.5px] border-dashed p-4 ${
                    errorFor("shopPhoto") ? "border-danger-500 bg-danger-100" : "border-brand-500 bg-brand-50"
                  } focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-700`}
                >
                  <input
                    id="shop-photo"
                    name="shopPhoto"
                    type="file"
                    accept={SHOP_PHOTO_ACCEPT}
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null;
                      setPhoto(file);
                      setPhotoPreviewUrl((current) => {
                        if (current) URL.revokeObjectURL(current);
                        return file ? URL.createObjectURL(file) : null;
                      });
                      if (clientError?.field === "shopPhoto") setClientError(null);
                    }}
                    aria-invalid={Boolean(errorFor("shopPhoto")) || undefined}
                    aria-describedby={errorFor("shopPhoto") ? "shop-photo-error" : "shop-photo-hint"}
                    className="sr-only"
                  />
                  <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
                    {photoPreviewUrl ? (
                      <Image src={photoPreviewUrl} alt="" fill unoptimized className="object-cover" />
                    ) : (
                      <Image src="/icons/register-shop/camera.svg" alt="" width={20} height={20} />
                    )}
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-body font-bold text-brand-700">
                      {photo ? "Photo added · tap to change" : "Add a shop photo"}
                    </span>
                    <span className="truncate text-micro font-medium text-ink-600">
                      {photo ? photo.name : "Your shop front or sign"}
                    </span>
                  </span>
                </label>
                <p id="shop-photo-hint" className="text-micro font-medium text-ink-400">
                  Buyers see it on your shop page. It also helps our team check your shop is real.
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
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder={registerShopDemo.phonePlaceholder}
                  aria-invalid={Boolean(errorFor("phone")) || undefined}
                  aria-describedby={errorFor("phone") ? "shop-phone-error" : "shop-phone-hint"}
                  className={`${inputClasses} ${
                    errorFor("phone")
                      ? "border-danger-500 focus-visible:outline-danger-500"
                      : "border-ink-200 focus-visible:outline-brand-700"
                  }`}
                />
                <p id="shop-phone-hint" className="text-micro font-medium text-ink-400">
                  Only our team uses it, to confirm your shop. Buyers won’t see it.
                </p>
                {errorFor("phone") && <FieldError id="shop-phone-error">{errorFor("phone")}</FieldError>}
              </div>
            </div>

            {serverError && !serverError.field && !clientError && (
              <p role="alert" className="rounded-xl bg-danger-100 px-3.5 py-2.5 text-body-sm font-semibold text-danger-600">
                {serverError.message}
              </p>
            )}

            <div className="fixed inset-x-0 bottom-0 z-10 flex flex-col gap-2 border-t border-ink-200 bg-white px-4 pt-3 pb-[calc(28px+env(safe-area-inset-bottom))] lg:static lg:z-auto lg:border-0 lg:bg-transparent lg:p-0 lg:pt-2">
              <div className="flex gap-2.5">
                {back && (
                  <button
                    type="button"
                    onClick={back}
                    disabled={pending}
                    className={`flex items-center justify-center gap-1 rounded-btn border-[1.5px] border-ink-200 bg-white px-4 py-3.5 text-button font-extrabold text-ink-900 hover:bg-ink-100 disabled:opacity-50 ${focusClasses}`}
                  >
                    <ChevronLeft aria-hidden="true" className="-ml-1 size-5" />
                    Back
                  </button>
                )}
                <button
                  type="submit"
                  disabled={pending}
                  className={`flex-1 rounded-btn bg-brand-600 px-4 py-3.75 text-button font-extrabold text-white hover:bg-brand-700 disabled:opacity-50 ${focusClasses}`}
                >
                  {step === 3 ? (pending ? "Sending…" : "Send for review") : "Continue"}
                </button>
              </div>
              <p className="text-center text-micro font-medium text-ink-400">
                {step === 3 ? "We’ll check your shop, usually within 1 day" : "Your answers are kept as you go"}
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
