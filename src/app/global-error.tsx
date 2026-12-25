"use client";

import { useEffect } from "react";
import "./globals.css";

/** Replaces the root layout when that itself fails, so it brings its own document. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <title>Something went wrong | Surplus Network</title>
        <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
          <h1 className="text-h2 text-ink-900">Something went wrong</h1>
          <p role="alert" className="text-body text-ink-600">
            Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            className="mt-2 rounded-btn bg-brand-600 px-5 py-3 text-button text-white hover:bg-brand-700"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
