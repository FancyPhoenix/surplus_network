import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Shops | Surplus Network" };

export default function ShopsPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-h1-mobile text-brand-700 lg:text-h1">Shops</h1>
      <Link
        href="/shops/shwe-bakery"
        className="w-fit rounded-btn bg-brand-600 px-4 py-3 text-button font-extrabold text-white transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
      >
        View demo shop profile
      </Link>
    </div>
  );
}
