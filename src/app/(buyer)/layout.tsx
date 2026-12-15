import { Plus_Jakarta_Sans } from "next/font/google";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export default function BuyerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${plusJakarta.variable} min-h-screen bg-[#F4F7F5] text-[#13211A] [font-family:var(--font-plus-jakarta),ui-sans-serif,system-ui,sans-serif]`}
    >
      {children}
    </div>
  );
}
