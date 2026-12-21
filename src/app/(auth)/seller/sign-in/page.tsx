import type { Metadata } from "next";
import { SignIn } from "@/components/auth/sign-in";

export const metadata: Metadata = { title: "Sign in | Surplus Network" };

/** Figma "Seller · Sign in". */
export default function SellerSignInPage() {
  return <SignIn role="seller" />;
}
