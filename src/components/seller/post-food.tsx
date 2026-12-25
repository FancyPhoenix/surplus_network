import { House, Plus, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { PostFoodDraft } from "@/lib/seller/form-shared";
import { PostFoodForm } from "./post-food-form";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** Figma "Seller · Post food": mobile top bar and desktop nav/card. */
export function PostFood({
  shopName,
  approvalLabel,
  draft,
}: {
  shopName: string;
  approvalLabel: string;
  /** Details copied from an old post; null for a blank form. */
  draft: PostFoodDraft | null;
}) {
  return (
    <div className="min-h-screen bg-ink-100">
      <header className="border-b border-ink-200 bg-white">
        <div className="page-container flex items-center gap-3 py-3.5 lg:hidden">
          <Link
            href="/seller/shop-owner-home"
            aria-label="Close and back to home"
            className={`flex size-9 shrink-0 items-center justify-center rounded-full bg-ink-100 ${focusClasses}`}
          >
            <Image src="/icons/post-food/x.svg" alt="" width={18} height={18} />
          </Link>
          <h1 className="text-title font-extrabold text-ink-900">Post extra food</h1>
        </div>

        <div className="hidden lg:flex lg:items-center lg:justify-between lg:px-6 lg:py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-700">
              <Image
                src="/icons/shop-owner-home/store-desktop.svg"
                alt=""
                width={20}
                height={20}
              />
            </span>
            <span className="text-h3 font-extrabold text-ink-900">{shopName}</span>
            <span className="flex items-center gap-1.5 rounded-full bg-brand-100 py-1 pr-2.5 pl-2">
              <Image src="/icons/shop-owner-home/check-desktop.svg" alt="" width={13} height={13} />
              <span className="text-body-sm font-bold text-brand-700">{approvalLabel}</span>
            </span>
          </div>

          <nav aria-label="Seller navigation" className="flex items-center gap-2">
            <Link
              href="/seller/shop-owner-home"
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2.25 text-body-sm font-semibold text-ink-600 hover:bg-ink-100 ${focusClasses}`}
            >
              <House aria-hidden="true" className="size-4.5" />
              Home
            </Link>
            <Link
              href="/seller/profile"
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2.25 text-body-sm font-semibold text-ink-600 hover:bg-ink-100 ${focusClasses}`}
            >
              <UserRound aria-hidden="true" className="size-4.5" />
              Profile
            </Link>
            <Link
              href="/seller/post-food"
              aria-current="page"
              className={`flex items-center gap-1.5 rounded-xl bg-brand-600 py-2.5 pr-4 pl-3.5 text-body-sm font-extrabold text-white hover:bg-brand-700 ${focusClasses}`}
            >
              <Plus aria-hidden="true" className="size-4" strokeWidth={3} />
              Post food
            </Link>
          </nav>
        </div>
      </header>

      <main className="page-container pt-4 pb-16 lg:pt-6">
        <div className="hidden flex-col gap-4 lg:flex">
          <Link
            href="/seller/shop-owner-home"
            className={`flex w-fit items-center gap-1.5 text-body-sm font-bold text-ink-600 hover:text-brand-700 ${focusClasses}`}
          >
            <Image src="/icons/post-food/back.svg" alt="" width={16} height={16} />
            Back to home
          </Link>
          <h2 className="text-h1 font-extrabold text-ink-900">Post extra food</h2>
        </div>

        <div className="mt-4 bg-white lg:mt-6 lg:rounded-dialog lg:border lg:border-ink-200 lg:p-8">
          <PostFoodForm draft={draft} />
        </div>
      </main>
    </div>
  );
}
