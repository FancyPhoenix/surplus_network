import { WorkspaceLayout } from "@/components/workspace-layout";
import { requireDemoAccountType } from "@/lib/demo-account";

export default async function SellerLayout({ children }: LayoutProps<"/">) {
  await requireDemoAccountType("seller");

  return <WorkspaceLayout accountType="seller">{children}</WorkspaceLayout>;
}
