import { BuyerHeader } from "@/components/buyer/buyer-header";

export default function BuyerLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <BuyerHeader />
      {/* Pages set their own width so screens like home can run edge to edge. Bottom padding clears the mobile tab bar. */}
      <main className="flex-1 pb-[calc(var(--spacing)*24+env(safe-area-inset-bottom))] lg:pb-0">
        {children}
      </main>
    </>
  );
}
