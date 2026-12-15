import { ShopsPageView } from "@/components/buyer/shops-page-view";
import { exampleShopCategories, exampleShopList } from "@/components/buyer/shops-example-data";

export default function ShopsPage() {
  return (
    <ShopsPageView
      shops={exampleShopList}
      categories={exampleShopCategories}
      locationLabel="Sanchaung, Yangon"
      title="Shops near you"
      subtitle="Sanchaung, Yangon · nearest first · approved shops only"
      profileHrefBase="/shop-profile"
    />
  );
}
