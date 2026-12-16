import { ChevronRight, Shield, ShoppingBag, Store } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { selectDemoAccount } from "@/lib/demo-account";

export const metadata: Metadata = { title: "Choose an account | Surplus Network" };

const accountOptions = [
  { value: "buyer", label: "Buyer", description: "Find surplus food nearby", icon: ShoppingBag },
  { value: "seller", label: "Seller", description: "Manage your shop and food listings", icon: Store },
  { value: "admin", label: "Admin", description: "Review shops and reports", icon: Shield },
] as const;

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <section
        aria-labelledby="account-heading"
        className="w-full max-w-md rounded-dialog border border-ink-200 bg-white p-6 shadow-card sm:p-8"
      >
        <div className="mb-6 flex items-center gap-2">
          <Image src="/surplus-logo.svg" alt="" width={40} height={40} />
          <span className="text-title tracking-tight">
            surplus <span className="font-medium text-brand-700">network</span>
          </span>
        </div>
        <h1 id="account-heading" className="text-h1-mobile text-ink-900">
          Choose an account type
        </h1>
        <p className="mt-2 text-body font-medium text-ink-600">
          Select a role to preview its workspace.
        </p>
        <form action={selectDemoAccount} className="mt-6 grid gap-3">
          {accountOptions.map(({ value, label, description, icon: Icon }) => (
            <button
              key={value}
              type="submit"
              name="accountType"
              value={value}
              className="flex cursor-pointer items-center gap-3 rounded-btn border border-ink-200 px-3 py-3 text-left hover:border-brand-600 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700">
                <Icon aria-hidden="true" size={20} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-body-lg font-bold">{label}</span>
                <span className="text-body-sm font-medium text-ink-600">{description}</span>
              </span>
              <ChevronRight aria-hidden="true" size={16} className="shrink-0 text-brand-700" />
            </button>
          ))}
        </form>
      </section>
    </main>
  );
}
