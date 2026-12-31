import Image from "next/image";
import Link from "next/link";
import { confirmMarkSoldOut } from "@/app/(seller)/seller/mark-sold-out/[id]/actions";
import type { SellerMarkSoldOut } from "@/lib/seller/mark-sold-out";
import type { ShopOwnerHome } from "@/lib/seller/shop-owner-home";
import { MarkSoldOutSubmitButton } from "./mark-sold-out-submit-button";
import { ShopOwnerHomeScreen } from "./shop-owner-home";

/**
 * Figma "Seller · Mark sold out (confirm)": the seller home stays visible
 * behind the scrim while the confirmation dialog carries the mutation.
 */
export function SellerMarkSoldOutScreen({
  home,
  confirmation,
  errorMessage,
}: {
  home: ShopOwnerHome;
  confirmation: SellerMarkSoldOut;
  errorMessage?: string;
}) {
  return (
    <div className="fixed inset-0 overflow-hidden bg-ink-100">
      <div className="h-full overflow-hidden" aria-hidden="true" inert>
        <ShopOwnerHomeScreen data={home} />
      </div>

      <Link
        href="/seller/shop-owner-home"
        aria-label="Cancel and back to home"
        className="absolute inset-0 z-40 bg-ink-900/50"
      />

      <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center p-6">
        <form
          action={confirmMarkSoldOut}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mark-sold-out-title"
          aria-describedby="mark-sold-out-description"
          className="pointer-events-auto flex w-[342px] max-w-full flex-col items-center gap-3.5 rounded-dialog bg-white px-5 pt-6 pb-5 text-center lg:w-[420px]"
        >
          <input type="hidden" name="listingId" value={confirmation.id} />

          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-danger-100">
            <Image
              src="/icons/mark-sold-out/alert.svg"
              alt=""
              width={26}
              height={26}
            />
          </span>

          <h1 id="mark-sold-out-title" className="text-h3 font-extrabold text-ink-900">
            {confirmation.title}
          </h1>
          <p
            id="mark-sold-out-description"
            className="text-body-sm font-medium leading-[1.1875rem] text-ink-600"
          >
            {confirmation.description}
          </p>

          {confirmation.shopToken && (
            <div className="flex w-full flex-col gap-1 rounded-xl bg-brand-100 px-3 py-2.5">
              <p className="text-micro font-bold tracking-wide text-brand-700 uppercase">
                Your 6-digit code · give to the buyer
              </p>
              <p className="font-mono text-[1.5rem] leading-none font-extrabold tracking-[0.35em] text-brand-700">
                {confirmation.shopToken}
              </p>
            </div>
          )}

          {confirmation.canVerifyPickup && (
            <div className="flex w-full flex-col gap-1.5 text-left">
              <label
                htmlFor="mark-sold-out-buyer-token"
                className="text-body-sm font-bold text-ink-900"
              >
                Buyer’s 6-digit pickup code
              </label>
              <input
                id="mark-sold-out-buyer-token"
                name="buyerToken"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                placeholder="000000"
                aria-label="Buyer's 6-digit pickup code"
                className="w-full rounded-btn border border-ink-200 bg-white px-3 py-2.5 text-center font-mono text-body-lg font-extrabold tracking-[0.3em] text-ink-900 placeholder:tracking-[0.3em] placeholder:text-ink-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
              />
              <label
                htmlFor="mark-sold-out-quantity"
                className="text-body-sm font-bold text-ink-900"
              >
                Items collected ({confirmation.quantityLeft} left)
              </label>
              <input
                id="mark-sold-out-quantity"
                name="quantity"
                type="number"
                min={1}
                max={confirmation.quantityLeft}
                defaultValue={1}
                required
                aria-label="Number of items collected"
                className="w-full rounded-btn border border-ink-200 bg-white px-3 py-2.5 text-center text-body-sm font-bold text-ink-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
              />
            </div>
          )}

          {errorMessage && (
            <p role="alert" className="text-caption font-semibold text-danger-600">
              {errorMessage}
            </p>
          )}

          <div className="flex w-full items-start gap-2.5 pt-1.5">
            <Link
              href="/seller/shop-owner-home"
              className="flex flex-1 items-start justify-center rounded-btn border-[1.5px] border-ink-200 bg-white px-3 py-3.5 text-body-lg font-bold text-ink-900 hover:bg-ink-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
            >
              {confirmation.cancelLabel}
            </Link>
            <MarkSoldOutSubmitButton
              label={confirmation.confirmLabel}
              disabled={!confirmation.canVerifyPickup}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
