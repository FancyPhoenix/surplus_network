import { WorkspaceLayout } from "@/components/workspace-layout";
import { requireDemoAccountType } from "@/lib/demo-account";

export default async function BuyerLayout({ children }: LayoutProps<"/">) {
  await requireDemoAccountType("buyer");

  return <WorkspaceLayout accountType="buyer">{children}</WorkspaceLayout>;
}
