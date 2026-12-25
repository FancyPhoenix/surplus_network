import type { Metadata } from "next";
import { TERMS_UPDATED, termsSections } from "@/lib/terms";

export const metadata: Metadata = { title: "Terms & privacy | Surplus Network" };

/** Public: linked from sign-in, so it must open without an account. */
export default function TermsPage() {
  return (
    <article className="mx-auto flex w-full max-w-160 flex-col gap-5 rounded-card border border-ink-200 bg-white p-4 lg:rounded-dialog lg:p-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-h3 text-ink-900 lg:text-h2">Terms &amp; privacy</h1>
        <p className="text-body-sm font-medium text-ink-600">Last updated: {TERMS_UPDATED}</p>
      </div>
      {termsSections.map(({ title, body }) => (
        <section key={title} className="flex flex-col gap-1.5">
          <h2 className="text-body-lg font-extrabold text-ink-900">{title}</h2>
          <p className="text-body-sm leading-5.5 font-medium text-ink-600">{body}</p>
        </section>
      ))}
    </article>
  );
}
