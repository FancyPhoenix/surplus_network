import type { Metadata } from "next";
import { RegisterShop } from "@/components/seller/register-shop";

export const metadata: Metadata = { title: "Register your shop | Surplus Network" };

/** Figma "Seller · Register shop". */
export default function RegisterShopPage() {
  return <RegisterShop />;
}
