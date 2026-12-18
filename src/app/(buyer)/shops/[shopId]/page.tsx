import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopProfile } from "@/components/buyer/shop-profile";
import {
  demoShopIds,
  getDemoShopProfile,
} from "@/components/buyer/shop-profile-data";

type Props = PageProps<"/shops/[shopId]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { shopId } = await params;
  const shop = await getDemoShopProfile(shopId);

  return {
    title: shop
      ? `${shop.name} | Surplus Network`
      : "Shop not found | Surplus Network",
  };
}

// Demo-only route data. Replace with a backend lookup when the shop API is available.
export function generateStaticParams() {
  return demoShopIds.map((shopId) => ({ shopId }));
}

export default async function ShopProfilePage({ params }: Props) {
  const { shopId } = await params;
  const shop = await getDemoShopProfile(shopId);

  if (!shop) {
    notFound();
  }

  return <ShopProfile shop={shop} />;
}
