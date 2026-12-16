import type { Metadata } from "next";
import { WorkspaceLayout } from "@/components/workspace-layout";
import { requireDemoAccount } from "@/lib/demo-account";

const homeContent = {
  buyer: { heading: "Home", title: "Surplus Network" },
  seller: { heading: "Dashboard", title: "Seller Dashboard | Surplus Network" },
  admin: { heading: "Shops", title: "Admin Shops | Surplus Network" },
};

export async function generateMetadata(): Promise<Metadata> {
  const accountType = await requireDemoAccount();
  return { title: homeContent[accountType].title };
}

export default async function HomePage() {
  const accountType = await requireDemoAccount();
  const headingColor = accountType === "admin" ? "text-ink-900" : "text-brand-700";

  return (
    <WorkspaceLayout accountType={accountType}>
      <h1 className={`text-h1-mobile ${headingColor} lg:text-h1`}>
        {homeContent[accountType].heading}
      </h1>
    </WorkspaceLayout>
  );
}
