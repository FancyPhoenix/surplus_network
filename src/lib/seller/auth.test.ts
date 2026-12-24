import { beforeEach, describe, expect, it, vi } from "vitest";
import { shopMembers } from "@/db/schema";
import { fakeDb } from "@/test/fake-db";
import { requireShopRole } from "./auth";
import { getCurrentShopIdForRole, getCurrentShopMembership } from "./context";

type Membership = { userId: string; shopId: string; role: "owner" | "manager" | "staff" };
let memberships: Membership[] = [];
let signedInAs: string | null = null;

// vi.mock runs before the imports above, so load the helpers inside the factory.
vi.mock("drizzle-orm", async (importOriginal) => {
  const { fakeAnd, fakeEq } = await import("@/test/fake-db");
  return { ...(await importOriginal<typeof import("drizzle-orm")>()), eq: fakeEq, and: fakeAnd };
});
vi.mock("@/db", () => ({
  getDb: () =>
    fakeDb(
      () => memberships,
      (column) => (column === shopMembers.userId ? "userId" : column === shopMembers.shopId ? "shopId" : "role"),
    ),
}));
vi.mock("@/lib/auth/server", () => ({
  auth: { getSession: async () => ({ data: signedInAs ? { user: { id: signedInAs } } : null }) },
}));

const SHOP_1 = "shop-1";
const SHOP_2 = "shop-2";

async function statusOf(result: Awaited<ReturnType<typeof requireShopRole>>) {
  return result instanceof Response ? result.status : 200;
}

beforeEach(() => {
  signedInAs = null;
  memberships = [
    { userId: "alice", shopId: SHOP_1, role: "owner" },
    { userId: "bob", shopId: SHOP_2, role: "owner" },
    { userId: "mina", shopId: SHOP_2, role: "manager" },
    { userId: "sam", shopId: SHOP_2, role: "staff" },
  ];
});

describe("requireShopRole", () => {
  it("refuses people who are not signed in", async () => {
    expect(await statusOf(await requireShopRole(SHOP_1, "staff"))).toBe(401);
  });

  it("lets an owner act on their own shop", async () => {
    signedInAs = "alice";
    const result = await requireShopRole(SHOP_1, "owner");
    expect(result).toEqual({ ok: true, userId: "alice", role: "owner" });
  });

  it("does not let the owner of Shop 1 act on Shop 2", async () => {
    signedInAs = "alice";
    for (const role of ["owner", "manager", "staff"] as const) {
      expect(await statusOf(await requireShopRole(SHOP_2, role))).toBe(403);
    }
  });

  it("does not let the owner of Shop 2 act on Shop 1", async () => {
    signedInAs = "bob";
    expect(await statusOf(await requireShopRole(SHOP_1, "staff"))).toBe(403);
  });

  it("enforces the role order owner > manager > staff", async () => {
    signedInAs = "mina";
    expect(await statusOf(await requireShopRole(SHOP_2, "staff"))).toBe(200);
    expect(await statusOf(await requireShopRole(SHOP_2, "manager"))).toBe(200);
    expect(await statusOf(await requireShopRole(SHOP_2, "owner"))).toBe(403);

    signedInAs = "sam";
    expect(await statusOf(await requireShopRole(SHOP_2, "staff"))).toBe(200);
    expect(await statusOf(await requireShopRole(SHOP_2, "manager"))).toBe(403);
  });
});

describe("current shop for seller pages", () => {
  it("is empty for someone in no shop", async () => {
    signedInAs = "nobody";
    expect(await getCurrentShopMembership()).toBeNull();
  });

  it("picks the shop where the person has the highest role", async () => {
    memberships.push({ userId: "sam", shopId: "shop-3", role: "owner" });
    signedInAs = "sam";
    expect(await getCurrentShopMembership()).toEqual({ shopId: "shop-3", role: "owner" });
  });

  it("only returns the shop if the role there is high enough", async () => {
    signedInAs = "sam";
    expect(await getCurrentShopIdForRole("staff")).toBe(SHOP_2);
    expect(await getCurrentShopIdForRole("owner")).toBeNull();
  });
});
