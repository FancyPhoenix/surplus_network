import type { Metadata } from "next";

export const metadata: Metadata = { title: "Shops | Surplus Network" };

export default function ShopsPage() {
  return (
    <div className="page-container pt-8 lg:pb-8">
      <h1 className="text-h1-mobile text-brand-700 lg:text-h1">Shops</h1>
    </div>
  );
}
