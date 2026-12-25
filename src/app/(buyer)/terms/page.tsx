import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { TermsSections } from "@/components/terms/terms-sections";
import { getTermsDocument } from "@/lib/terms";

export const metadata: Metadata = {
  title: "Terms & privacy | Surplus Network",
  description: "Terms and privacy policy for buyers and shops on Surplus Network.",
};

/** Public terms & privacy page, with separate sections for buyers and shops. */
export default function TermsPage() {
  const { lastUpdatedLabel, groups } = getTermsDocument();

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <div className="flex items-center gap-3 lg:hidden">
        <Link
          href="/"
          aria-label="Back"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-ink-900 hover:bg-ink-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
        >
          <ChevronLeft aria-hidden="true" className="size-4.5" />
        </Link>
        <h1 className="text-title text-ink-900">Terms & privacy</h1>
      </div>

      <div className="flex flex-col gap-5 rounded-[18px] border border-ink-200 bg-white p-4 lg:gap-6 lg:rounded-[20px] lg:p-9">
        <div className="flex flex-col gap-1">
          <h1 className="hidden text-h2 text-ink-900 lg:block">Terms & privacy</h1>
          <p className="text-body-sm font-medium text-ink-600">{lastUpdatedLabel}</p>
        </div>

        <nav aria-label="Choose your terms" className="flex gap-2">
          {groups.map((group) => (
            <a
              key={group.audience}
              href={`#${group.audience}`}
              className="rounded-full bg-brand-100 px-3.5 py-2 text-body-sm font-bold text-brand-700 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
            >
              {group.label}
            </a>
          ))}
        </nav>

        {groups.map((group) => (
          <section
            key={group.audience}
            id={group.audience}
            aria-labelledby={`${group.audience}-heading`}
            className="flex scroll-mt-6 flex-col gap-5 border-t border-ink-200 pt-5"
          >
            <h2 id={`${group.audience}-heading`} className="text-h3 text-ink-900">
              {group.label}
            </h2>
            <TermsSections sections={group.sections} />
          </section>
        ))}
      </div>
    </div>
  );
}
