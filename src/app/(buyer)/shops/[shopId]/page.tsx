import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopProfile } from "@/components/buyer/shop-profile";
import { shopRepository } from "@/lib/buyer/shops";

type Props = PageProps<"/shops/[shopId]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { shopId } = await params;
  const shop = await shopRepository.getProfile(shopId);

  return {
    title: shop
      ? `${shop.name} | Surplus Network`
      : "Shop not found | Surplus Network",
  };
}

export default async function ShopProfilePage({ params }: Props) {
  const { shopId } = await params;
  const shop = await shopRepository.getProfile(shopId);

  if (!shop) {
    notFound();
  }

  return <ShopProfile shop={shop} />;
}
