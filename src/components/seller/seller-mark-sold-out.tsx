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
            <MarkSoldOutSubmitButton label={confirmation.confirmLabel} />
          </div>
        </form>
      </div>
    </div>
  );
}
