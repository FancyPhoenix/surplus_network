import type { Metadata } from "next";
import { SignIn } from "@/components/auth/sign-in";

export const metadata: Metadata = { title: "Sign in | Surplus Network" };

/** Figma "Buyer · Sign in", reached from the role toggle on the sign-in screens. */
export default function BuyerSignInPage() {
  return <SignIn role="buyer" />;
}
