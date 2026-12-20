import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { SellerProfileDesktopShell } from "./seller-profile-shell";
import type { SellerTerms } from "@/lib/seller/profile-pages";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** Figma "Seller · Terms & privacy" (mobile + desktop settings panel). */
export function SellerTermsPrivacyScreen({
  terms,
  shopPreviewHref,
}: {
  terms: SellerTerms;
  shopPreviewHref: string;
}) {
  const content = (
    <div className="flex flex-col gap-5">
      <p className="text-body-sm font-medium text-ink-600">{terms.lastUpdatedLabel}</p>
      <div className="flex flex-col gap-5">
        {terms.sections.map((section) => (
          <section key={section.title} className="flex flex-col gap-1.5">
            <h2 className="text-body-lg font-extrabold text-ink-900">{section.title}</h2>
            <p className="text-body-sm leading-5.5 font-medium text-ink-600">{section.body}</p>
          </section>
        ))}
      </div>
      <p className="rounded-xl bg-ink-100 px-4 py-3 text-caption font-medium text-ink-600">
        {terms.note}
      </p>
    </div>
  );

  return (
    <>
      <div className="min-h-screen bg-ink-100 lg:hidden">
        <header className="border-b border-ink-200 bg-white px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/seller/profile"
              aria-label="Back"
              className={`flex size-9 items-center justify-center rounded-full bg-ink-100 text-ink-900 hover:bg-ink-200 ${focusClasses}`}
            >
              <ChevronLeft aria-hidden="true" className="size-4.5" />
            </Link>
            <h1 className="text-title font-extrabold text-ink-900">Terms & privacy</h1>
          </div>
        </header>
        <main className="px-4 py-5">
          <div className="rounded-[18px] border border-ink-200 bg-white p-4">{content}</div>
        </main>
      </div>

      <SellerProfileDesktopShell
        shopName={terms.shopName}
        approvalLabel={terms.approvalLabel}
        shopPreviewHref={shopPreviewHref}
        active="terms"
        title="Terms & privacy"
        subtitle={terms.lastUpdatedLabel}
      >
        {content}
      </SellerProfileDesktopShell>
    </>
  );
}
