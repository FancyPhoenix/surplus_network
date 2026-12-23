import Image from "next/image";
import Link from "next/link";
import { RegisterShopForm } from "./register-shop-form";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** Figma "Seller · Register shop": own top bar, mobile form and desktop card. */
export function RegisterShop({ inviteCount = 0 }: { inviteCount?: number }) {
  return (
    <div className="min-h-screen bg-ink-100">
      <header className="border-b border-ink-200 bg-white">
        <div className="page-container flex items-center gap-3 py-3.5">
          <Link
            href="/seller/sign-in"
            aria-label="Back to sign in"
            className={`flex size-9 shrink-0 items-center justify-center rounded-full bg-ink-100 lg:size-10 lg:rounded-xl lg:bg-brand-700 ${focusClasses}`}
          >
            <Image
              src="/icons/register-shop/back.svg"
              alt=""
              width={18}
              height={18}
              className="lg:hidden"
            />
            <Image
              src="/icons/register-shop/store.svg"
              alt=""
              width={20}
              height={20}
              className="hidden lg:block"
            />
          </Link>
          <h1 className="text-title font-extrabold text-ink-900 lg:text-[17px]">
            Register your shop
          </h1>
        </div>
      </header>

      <div className="page-container pt-4 pb-16 lg:pt-10 lg:pb-16">
        {inviteCount > 0 && (
          <Link
            href="/seller/invites"
            className={`mb-4 flex items-center justify-between gap-3 rounded-2xl bg-brand-100 p-4 text-brand-700 hover:bg-brand-50 lg:mx-auto lg:max-w-[720px] ${focusClasses}`}
          >
            <span className="text-body-sm font-bold">
              {inviteCount === 1
                ? "You've been invited to join a shop's team."
                : `You've been invited to join ${inviteCount} shops' teams.`}{" "}
              Joining instead of registering?
            </span>
            <span className="shrink-0 text-body-sm font-extrabold underline">View invites</span>
          </Link>
        )}
        <div className="lg:mx-auto lg:w-full lg:max-w-[720px] lg:rounded-dialog lg:border lg:border-ink-200 lg:bg-white lg:p-8">
          <RegisterShopForm />
        </div>
      </div>
    </div>
  );
}
