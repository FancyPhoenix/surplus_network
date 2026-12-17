import type { Metadata } from "next";
import { BuyerHome } from "@/components/buyer/home/buyer-home";
import { WorkspaceLayout } from "@/components/workspace-layout";
import { parseFoodFilters } from "@/lib/buyer/food";
import { requireDemoAccount } from "@/lib/demo-account";

const homeContent = {
  buyer: { title: "Surplus Network" },
  seller: { heading: "Dashboard", title: "Seller Dashboard | Surplus Network" },
  admin: { heading: "Shops", title: "Admin Shops | Surplus Network" },
};

export async function generateMetadata(): Promise<Metadata> {
  const accountType = await requireDemoAccount();
  return { title: homeContent[accountType].title };
}

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const accountType = await requireDemoAccount();

  if (accountType === "buyer") {
    return (
      <WorkspaceLayout accountType={accountType}>
        <BuyerHome filters={parseFoodFilters(await searchParams)} />
      </WorkspaceLayout>
    );
  }

  const headingColor = accountType === "admin" ? "text-ink-900" : "text-brand-700";

  return (
    <WorkspaceLayout accountType={accountType}>
      <h1 className={`text-h1-mobile ${headingColor} lg:text-h1`}>
        {homeContent[accountType].heading}
      </h1>
    </WorkspaceLayout>
  );
}
