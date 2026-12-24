import { ShieldAlert } from "lucide-react";
import Link from "next/link";

/** Shown instead of any admin page to signed-in people who aren't admins. */
export function AdminsOnly() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink-100 px-6">
      <div className="flex w-full max-w-[420px] flex-col items-center gap-3 rounded-[24px] border border-ink-200 bg-white p-8 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-warn-100 text-warn-700">
          <ShieldAlert aria-hidden="true" className="size-7" />
        </span>
        <h1 className="text-title font-extrabold text-ink-900">Admins only</h1>
        <p className="text-body-sm font-medium text-ink-600">
          Your account doesn’t have admin access. If you help run Surplus, ask an existing admin
          to add you from the Admins page.
        </p>
        <Link
          href="/"
          className="mt-2 rounded-btn bg-brand-600 px-5 py-3 text-body-sm font-bold text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
        >
          Go to Surplus
        </Link>
      </div>
    </main>
  );
}
