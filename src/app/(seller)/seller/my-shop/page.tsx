import type { Metadata } from "next";

export const metadata: Metadata = { title: "My Shop | Surplus Network" };

export default function MyShopPage() {
  return <h1 className="text-h1-mobile text-brand-700 lg:text-h1">My Shop</h1>;
}
