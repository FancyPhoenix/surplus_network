import { ShopProfileView } from "@/components/buyer/shop-profile-view";
import { exampleShop, exampleShopListings } from "@/components/buyer/shop-profile-example-data";

export default function ShopsPage() {
  return <ShopProfileView shop={exampleShop} listings={exampleShopListings} backHref="/food" />;
}
