import { WorkspaceLayout } from "@/components/workspace-layout";
import { requireDemoAccountType } from "@/lib/demo-account";

export default async function AdminLayout({ children }: LayoutProps<"/">) {
  await requireDemoAccountType("admin");

  return <WorkspaceLayout accountType="admin">{children}</WorkspaceLayout>;
}
