"use client";

import Link from "next/link";
import { useEffect } from "react";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-h2 text-ink-900">Something went wrong</h1>
      <p role="alert" className="max-w-100 text-body text-ink-600">
        We couldn’t load this page. Please try again in a moment.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className={`rounded-btn bg-brand-600 px-5 py-3 text-button text-white hover:bg-brand-700 ${focusClasses}`}
        >
          Try again
        </button>
        <Link
          href="/"
          className={`rounded-btn border border-ink-200 bg-white px-5 py-3 text-button text-ink-900 hover:bg-ink-100 ${focusClasses}`}
        >
          Go home
        </Link>
      </div>
    </main>
  );
}
