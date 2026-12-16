import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const accountTypes = ["buyer", "seller", "admin"] as const;
export type AccountType = (typeof accountTypes)[number];
const demoAccountCookie = "surplus_demo_account";

function isAccountType(value: unknown): value is AccountType {
  return accountTypes.some((accountType) => accountType === value);
}

export async function selectDemoAccount(formData: FormData) {
  "use server";

  const accountType = formData.get("accountType");
  if (!isAccountType(accountType)) {
    redirect("/login");
  }

  const cookieStore = await cookies();
  cookieStore.set(demoAccountCookie, accountType, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  redirect("/");
}

export async function requireDemoAccount() {
  const accountType = (await cookies()).get(demoAccountCookie)?.value;
  if (!isAccountType(accountType)) {
    redirect("/login");
  }
  return accountType;
}

export async function requireDemoAccountType(expectedType: AccountType) {
  const accountType = await requireDemoAccount();
  if (accountType !== expectedType) {
    redirect("/");
  }
}
