import { BuyerHeader } from "@/components/buyer/buyer-header";

export default function BuyerLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <BuyerHeader />
      <main className="page-container pt-8 pb-[calc(var(--spacing)*24+env(safe-area-inset-bottom))] lg:pb-8">
        {children}
      </main>
    </>
  );
}
