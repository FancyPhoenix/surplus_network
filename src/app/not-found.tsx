import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found | Surplus Network" };

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-h2 text-ink-900">Page not found</h1>
      <p className="max-w-100 text-body text-ink-600">
        This page doesn’t exist, or the post or shop is no longer available.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-btn bg-brand-600 px-5 py-3 text-button text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
      >
        See food nearby
      </Link>
    </main>
  );
}
