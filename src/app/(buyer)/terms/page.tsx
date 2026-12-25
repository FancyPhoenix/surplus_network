import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SettingsSidebar } from "@/components/buyer/profile/settings-sidebar";
import { getBuyerProfile } from "@/lib/buyer/profile";
import { TERMS_UPDATED, termsSections } from "@/lib/terms";

export const metadata: Metadata = { title: "Terms & privacy | Surplus Network" };

function TermsText() {
  return termsSections.map(({ title, body }) => (
    <section key={title} className="flex flex-col gap-1.5">
      <h2 className="text-body-lg font-extrabold text-ink-900">{title}</h2>
      <p className="text-body-sm leading-5.5 font-medium text-ink-600">{body}</p>
    </section>
  ));
}

/**
 * Public: linked from sign-in, so it must open without an account. Signed-in
 * buyers see it as a settings page, with the settings menu beside it.
 */
export default async function TermsPage() {
  const signedIn = Boolean((await getBuyerProfile()).id);

  if (!signedIn) {
    return (
      <article className="mx-auto flex w-full max-w-160 flex-col gap-5 rounded-card border border-ink-200 bg-white p-4 lg:rounded-dialog lg:p-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-h3 text-ink-900 lg:text-h2">Terms &amp; privacy</h1>
          <p className="text-body-sm font-medium text-ink-600">Last updated: {TERMS_UPDATED}</p>
        </div>
        <TermsText />
      </article>
    );
  }

  return (
    <>
      {/* Mobile back button and title, like the other settings pages. */}
      <div className="flex items-center gap-3 pb-4.5 lg:hidden">
        <Link
          href="/profile"
          aria-label="Back"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-ink-900 hover:bg-ink-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
        >
          <ChevronLeft aria-hidden="true" className="size-4.5" />
        </Link>
        <h1 className="text-title text-ink-900">Terms &amp; privacy</h1>
      </div>

      <div className="lg:flex lg:items-stretch lg:gap-6">
        <div className="hidden lg:flex">
          <SettingsSidebar active="terms" />
        </div>

        <article className="flex flex-col gap-5 rounded-card border border-ink-200 bg-white p-4 lg:min-h-[calc(100vh-12rem)] lg:min-w-0 lg:flex-1 lg:rounded-[20px] lg:px-9 lg:pt-8 lg:pb-9">
          <div className="flex flex-col gap-1">
            <h1 className="hidden text-h2 text-ink-900 lg:block">Terms &amp; privacy</h1>
            <p className="text-body-sm font-medium text-ink-600">Last updated: {TERMS_UPDATED}</p>
          </div>
          <TermsText />
        </article>
      </div>
    </>
  );
}
