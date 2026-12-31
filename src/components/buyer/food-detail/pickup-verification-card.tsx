"use client";

import { CircleCheck, KeyRound, RefreshCw, ShieldCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import {
  confirmShopPickupCodeAction,
  generatePickupCodeAction,
  type PickupActionState,
} from "@/app/(buyer)/food/[id]/actions";
import type { BuyerPickupState } from "@/lib/pickup";

const initialState: PickupActionState = { status: "idle" };
const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/**
 * Buyer side of the in-person pickup check. The buyer gets a 6-digit code to
 * show at the counter, then enters the shop's different 6-digit code to unlock
 * reviews and reports. Shop members never see this form.
 */
export function PickupVerificationCard({
  foodId,
  state,
}: {
  foodId: string;
  state: BuyerPickupState;
}) {
  const [generateState, generateAction, generating] = useActionState(
    generatePickupCodeAction.bind(null, foodId),
    initialState,
  );
  const [confirmState, confirmAction, confirming] = useActionState(
    confirmShopPickupCodeAction.bind(null, foodId),
    initialState,
  );

  // Keep a pending verification visible even if the post is no longer on
  // public offer (e.g. last item collected by another buyer after shop
  // confirmed this buyer's code). They still need to enter the shop's code.
  const hasActiveVerification = Boolean(state.verification && !state.verification.verified);
  if (state.blockedReason === "not-available" && !hasActiveVerification && !state.verification?.verified) return null;

  const buyerToken =
    generateState.buyerToken ?? confirmState.buyerToken ?? state.verification?.buyerToken ?? null;
  const shopConfirmed = Boolean(state.verification?.shopConfirmed);
  const verified = state.verification?.verified || Boolean(confirmState.verified);
  const generateError = generateState.status === "error" ? generateState.message : null;
  const confirmError = confirmState.status === "error" ? confirmState.message : null;
  const notice =
    generateState.status === "ok" || confirmState.status === "ok"
      ? (confirmState.message ?? generateState.message)
      : null;

  return (
    <section
      id="pickup"
      aria-labelledby="pickup-title"
      className="flex flex-col gap-3 rounded-card border border-ink-200 bg-white p-4"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-100 text-brand-600">
          <ShieldCheck aria-hidden="true" className="size-4.5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 id="pickup-title" className="text-body font-extrabold text-ink-900">
            Verify your pickup
          </h2>
          <p className="text-caption font-medium text-ink-600">
            {verified
              ? "Pickup confirmed in person"
              : "Show your code at the shop to unlock reviews and reports"}
          </p>
        </div>
      </div>

      {state.blockedReason === "sign-in" ? (
        <div className="flex flex-col gap-2 rounded-xl bg-brand-100 px-3 py-2.5">
          <p className="text-body-sm font-medium text-ink-600">
            Sign in to get a 6-digit pickup code for this post.
          </p>
          <Link
            href="/sign-in"
            className={`self-start rounded-btn bg-brand-600 px-4 py-2.5 text-body-sm font-bold text-white hover:bg-brand-700 ${focusClasses}`}
          >
            Sign in
          </Link>
        </div>
      ) : state.blockedReason === "own-shop" ? (
        <p className="flex items-start gap-2 rounded-xl bg-warn-100 px-3 py-2.5 text-body-sm font-medium text-ink-600">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warn-700" />
          This is your own shop’s post. You can’t collect your own food as a buyer.
        </p>
      ) : verified ? (
        <p className="flex items-center gap-2 rounded-xl bg-brand-100 px-3 py-2.5 text-body-sm font-bold text-brand-700">
          <CircleCheck aria-hidden="true" className="size-4.5 shrink-0" />
          Pickup verified! You can now leave a review or report a problem.
        </p>
      ) : (
        <>
          {buyerToken && (
            <div className="flex flex-col gap-1 rounded-xl bg-ink-100 px-3 py-3">
              <p className="text-micro font-bold tracking-wide text-ink-600 uppercase">
                Your 6-digit pickup code
              </p>
              <p
                aria-label={`Your pickup code is ${buyerToken.split("").join(" ")}`}
                className="font-mono text-[1.75rem] leading-none font-extrabold tracking-[0.35em] text-ink-900"
              >
                {buyerToken}
              </p>
              <p className="text-micro font-medium text-ink-600">
                Show this at the counter. The shop will enter it and give you their own code.
              </p>
            </div>
          )}

          {shopConfirmed && buyerToken && (
            <form action={confirmAction} className="flex flex-col gap-2">
              <label
                htmlFor="shop-pickup-token"
                className="text-body-sm font-bold text-ink-900"
              >
                Enter the shop’s 6-digit code
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="shop-pickup-token"
                  name="shopToken"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  placeholder="000000"
                  aria-label="Shop's 6-digit pickup code"
                  className="w-32 rounded-btn border border-ink-200 bg-white px-3 py-2.5 text-center font-mono text-body-lg font-extrabold tracking-[0.25em] text-ink-900 placeholder:tracking-[0.25em] placeholder:text-ink-400"
                />
                <button
                  type="submit"
                  disabled={confirming}
                  className={`flex-1 rounded-btn bg-brand-600 px-4 py-2.5 text-body-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50 ${focusClasses}`}
                >
                  {confirming ? "Verifying…" : "Verify pickup"}
                </button>
              </div>
            </form>
          )}

          {state.canGenerate && (
            <form action={generateAction}>
              <button
                type="submit"
                disabled={generating}
                className={`flex w-full items-center justify-center gap-2 rounded-btn px-4 py-2.5 text-body-sm font-bold ${
                  buyerToken
                    ? "border border-ink-200 bg-white text-ink-900 hover:bg-ink-100"
                    : "bg-brand-600 text-white hover:bg-brand-700"
                } disabled:opacity-50 ${focusClasses}`}
              >
                {buyerToken ? (
                  <RefreshCw aria-hidden="true" className="size-4" />
                ) : (
                  <KeyRound aria-hidden="true" className="size-4" />
                )}
                {generating
                  ? "Generating…"
                  : buyerToken
                    ? "Generate a new code"
                    : "Generate pickup code"}
              </button>
            </form>
          )}

          {buyerToken && !shopConfirmed && (
            <p className="text-micro font-medium text-ink-600">
              Waiting for the shop to confirm your code at the counter.
            </p>
          )}
        </>
      )}

      {generateError && (
        <p role="alert" className="text-caption font-semibold text-danger-600">
          {generateError}
        </p>
      )}
      {confirmError && (
        <p role="alert" className="text-caption font-semibold text-danger-600">
          {confirmError}
        </p>
      )}
      {notice && !verified && (
        <p role="status" className="text-caption font-semibold text-brand-700">
          {notice}
        </p>
      )}
    </section>
  );
}
