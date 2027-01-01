"use client";

import { CircleCheck, KeyRound, ShieldCheck, User } from "lucide-react";
import { useActionState } from "react";
import {
  confirmPickupCodeAction,
  type ConfirmPickupState,
} from "@/app/(seller)/seller/shop-owner-home/actions";
import type { ShopPickupRequest } from "@/lib/pickup";

const initialState: ConfirmPickupState = { status: "idle" };
const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

function PickupRequestCard({ request }: { request: ShopPickupRequest }) {
  const [state, formAction, pending] = useActionState(
    confirmPickupCodeAction,
    initialState,
  );
  const shopConfirmed = request.shopConfirmed || state.status === "ok";
  const verified = request.verified || (shopConfirmed && request.buyerConfirmed);

  return (
    <article className="flex flex-col gap-3 rounded-card border border-brand-500 bg-white p-4">
      <div className="flex flex-col gap-1">
        <p className="text-body-lg font-extrabold text-ink-900">{request.listingName}</p>
        <p className="flex items-center gap-1.5 text-caption font-medium text-ink-600">
          <User aria-hidden="true" className="size-3.5 shrink-0" />
          {request.buyerName} generated a pickup code
        </p>
      </div>

      <div className="flex flex-col gap-1 rounded-xl bg-brand-100 px-3 py-3">
        <p className="text-micro font-bold tracking-wide text-brand-700 uppercase">
          Your 6-digit code · give to the buyer
        </p>
        <p
          aria-label={`Your pickup code is ${request.shopToken.split("").join(" ")}`}
          className="font-mono text-[1.75rem] leading-none font-extrabold tracking-[0.35em] text-brand-700"
        >
          {request.shopToken}
        </p>
      </div>

      {verified ? (
        <p className="flex items-center gap-2 text-body-sm font-bold text-brand-700">
          <CircleCheck aria-hidden="true" className="size-4.5 shrink-0" />
          Codes matched and pickup verified.
        </p>
      ) : shopConfirmed ? (
        <p className="flex items-center gap-2 text-body-sm font-semibold text-ink-600">
          <CircleCheck aria-hidden="true" className="size-4.5 shrink-0 text-brand-600" />
          Code matched. Items recorded as collected. Waiting for the buyer to enter your code.
        </p>
      ) : request.canMarkSoldOut ? (
        <form action={formAction} className="flex flex-col gap-2">
          <input type="hidden" name="listingId" value={request.listingId} />
          <label
            htmlFor={`buyer-token-${request.id}`}
            className="text-body-sm font-bold text-ink-900"
          >
            Enter the buyer’s 6-digit code
          </label>
          <div className="flex items-center gap-2">
            <input
              id={`buyer-token-${request.id}`}
              name="buyerToken"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              placeholder="000000"
              aria-label="Buyer's 6-digit pickup code"
              className="w-32 rounded-btn border border-ink-200 bg-white px-3 py-2.5 text-center font-mono text-body-lg font-extrabold tracking-[0.25em] text-ink-900 placeholder:tracking-[0.25em] placeholder:text-ink-400"
            />
            <div className="flex flex-1 flex-col gap-1">
              <label
                htmlFor={`pickup-quantity-${request.id}`}
                className="text-caption font-bold text-ink-900"
              >
                Items collected ({request.quantityLeft} left)
              </label>
              <input
                id={`pickup-quantity-${request.id}`}
                name="quantity"
                type="number"
                min={1}
                max={request.quantityLeft}
                defaultValue={1}
                required
                aria-label="Number of items collected"
                className={`w-full rounded-btn border border-ink-200 bg-white px-3 py-2.5 text-center text-body-sm font-bold text-ink-900 ${focusClasses}`}
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={pending}
            className={`flex items-center justify-center gap-1.5 rounded-btn bg-brand-600 px-3 py-2.5 text-body-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50 ${focusClasses}`}
          >
            <KeyRound aria-hidden="true" className="size-4" />
            {pending ? "Confirming…" : "Confirm pickup"}
          </button>
        </form>
      ) : (
        <p className="text-caption font-medium text-ink-600">
          Pick-up time has ended for this post.
        </p>
      )}

      {state.status === "error" && state.message && (
        <p role="alert" className="text-caption font-semibold text-danger-600">
          {state.message}
        </p>
      )}
      {state.status === "ok" && state.message && (
        <p role="status" className="text-caption font-semibold text-brand-700">
          {state.message}
        </p>
      )}
    </article>
  );
}

/** In-app pickup notifications for the shop, with its own different 6-digit code. */
export function PickupRequests({ requests }: { requests: ShopPickupRequest[] }) {
  const pendingRequests = requests.filter((r) => !r.verified);
  if (pendingRequests.length === 0) return null;

  return (
    <section aria-labelledby="pickup-requests-title" className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h2
          id="pickup-requests-title"
          className="flex items-center gap-2 text-h3 font-extrabold text-ink-900"
        >
          <ShieldCheck aria-hidden="true" className="size-5 text-brand-600" />
          Pickup codes
        </h2>
        <p className="text-body-sm font-medium text-ink-600">
          Buyers waiting to collect. Give them your code in person, enter theirs and choose how many items they took.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {pendingRequests.map((request) => (
          <PickupRequestCard key={request.id} request={request} />
        ))}
      </div>
    </section>
  );
}
