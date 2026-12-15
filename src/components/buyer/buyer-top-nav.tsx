import Link from "next/link";
import { ChevronDown, Home, MapPin, Search, Store, User } from "lucide-react";
import type { BuyerNavKey } from "@/types/buyer";

type BuyerTopNavProps = {
  active: BuyerNavKey;
  locationLabel?: string;
  searchPlaceholder?: string;
};

export function BuyerTopNav({
  active,
  locationLabel = "Sanchaung, Yangon",
  searchPlaceholder = "Search food or shops",
}: BuyerTopNavProps) {
  const navItems: Array<{
    key: BuyerNavKey;
    label: string;
    href: string;
    icon: typeof Home;
  }> = [
    { key: "home", label: "Home", href: "/food", icon: Home },
    { key: "shops", label: "Shops", href: "/shop-profile", icon: Store },
    { key: "profile", label: "Profile", href: "#", icon: User },
  ];

  return (
    <header className="border-b border-[#E2E9E5] bg-white">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 px-6 py-[14px] xl:px-[120px]">
        <div className="flex items-center gap-[10px]">
          <Link href="/food" className="flex items-center gap-[10px]" aria-label="Surplus Network home">
            <div className="flex size-10 items-center justify-center rounded-xl bg-[#0F8A4F] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]">
              <span className="text-[18px] font-extrabold leading-none">s</span>
            </div>
            <div className="flex items-baseline text-[18px] tracking-[-0.02em]">
              <span className="font-extrabold text-[#13211A]">surplus</span>
              <span className="ml-1 font-medium text-[#0F8A4F]">network</span>
            </div>
          </Link>

          <button
            type="button"
            className="ml-1 hidden items-center gap-1.5 rounded-full bg-[#E4F5EC] py-2 pl-[10px] pr-3 text-[13px] font-bold text-[#0B6B3D] md:flex"
          >
            <MapPin className="size-4" />
            <span>{locationLabel}</span>
            <ChevronDown className="size-3.5" />
          </button>
        </div>

        <label className="hidden w-full max-w-[420px] items-center gap-[10px] rounded-xl bg-[#F4F7F5] px-[14px] py-[11px] text-[#93A29A] ring-1 ring-transparent focus-within:ring-[#0F8A4F]/20 lg:flex">
          <Search className="size-[18px]" />
          <input
            type="search"
            placeholder={searchPlaceholder}
            className="w-full bg-transparent text-[14px] font-medium text-[#13211A] outline-none placeholder:text-[#93A29A]"
            aria-label="Search food or shops"
          />
        </label>

        <nav className="flex items-center gap-2" aria-label="Buyer navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={[
                  "flex items-center gap-1.5 rounded-xl px-[14px] py-[9px] text-[14px] transition-colors",
                  isActive
                    ? "bg-[#E4F5EC] font-extrabold text-[#0B6B3D]"
                    : "font-semibold text-[#5B6B63] hover:bg-[#F4F7F5] hover:text-[#13211A]",
                ].join(" ")}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon className="size-[18px]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
