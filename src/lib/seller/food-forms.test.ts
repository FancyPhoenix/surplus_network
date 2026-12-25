import { beforeEach, describe, expect, it, vi } from "vitest";
import { submitFoodEdit } from "@/app/(seller)/seller/edit-food/[id]/actions";
import { submitPostFood } from "@/app/(seller)/seller/post-food/actions";
import { toPickupInput } from "@/lib/time";
import { getSellerFoodForEdit } from "./edit-food";
import { allergenNote, combineAllergens, formatKs, parseKs, splitAllergens } from "./form-shared";

const SHOP_ID = "11111111-1111-4111-8111-111111111111";
const LISTING_ID = "22222222-2222-4222-8222-222222222222";

/** Rows returned by each select, in order; and every row written. */
let selects: unknown[][] = [];
let written: Record<string, unknown>[] = [];

vi.mock("@/db", () => {
  const chain = (rows: () => unknown[]) => {
    const query: Record<string, unknown> = {
      then: (resolve: (value: unknown[]) => unknown) => Promise.resolve(rows()).then(resolve),
    };
    for (const name of ["from", "where", "limit", "orderBy", "returning"]) query[name] = () => query;
    query.values = query.set = (row: Record<string, unknown>) => {
      written.push(row);
      return query;
    };
    return query;
  };
  const db = {
    select: () => chain(() => selects.shift() ?? []),
    insert: () => chain(() => [{ id: LISTING_ID }]),
    update: () => chain(() => [{ id: LISTING_ID }]),
    transaction: (run: (tx: unknown) => unknown) => run(db),
  };
  return { getDb: () => db };
});
vi.mock("@/lib/photos", () => ({
  attachListingPhotos: async (rows: object[]) => rows.map((row) => ({ ...row, photoUrl: null })),
}));
vi.mock("@/lib/storage", () => ({
  uploadPhoto: async () => ({ ok: true, key: "photo-key" }),
  deletePhotos: async () => {},
  isPhotoKey: () => false,
}));
vi.mock("./context", () => ({
  getCurrentShopId: async () => SHOP_ID,
  getCurrentShopIdForRole: async () => SHOP_ID,
}));

const tomorrow = () => new Date(Math.floor(Date.now() / 60_000) * 60_000 + 24 * 60 * 60_000);

function form(values: Record<string, string | string[] | File>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) {
    for (const item of Array.isArray(value) ? value : [value]) data.append(key, item);
  }
  return data;
}

function postForm(changes: Record<string, string | string[]> = {}) {
  return form({
    kind: "discount",
    name: "Bread",
    photo: new File(["x"], "bread.jpg", { type: "image/jpeg" }),
    normalPrice: "3,500",
    yourPrice: "1,500",
    quantity: "4",
    pickupTime: toPickupInput(tomorrow()),
    allergens: ["wheat"],
    ...changes,
  });
}

beforeEach(() => {
  selects = [[{ isApproved: true, latitude: "16.8", longitude: "96.1" }]];
  written = [];
});

describe("posting food", () => {
  it("saves the chosen pick-up time and every allergen", async () => {
    const pickup = tomorrow();
    const state = await submitPostFood(
      { status: "idle" },
      postForm({ pickupTime: toPickupInput(pickup), otherAllergens: "sesame, shellfish" }),
    );
    expect(state.status).toBe("submitted");
    expect(written[0]).toMatchObject({
      pickupUntil: pickup,
      price: "1500",
      allergens: ["wheat", "sesame", "shellfish"],
    });
  });

  it.each(["Today, 8:30 PM", "", "2020-01-01T10:00"])("refuses pick-up time %j", async (pickupTime) => {
    const state = await submitPostFood({ status: "idle" }, postForm({ pickupTime }));
    expect(state).toMatchObject({ status: "error", field: "pickupTime" });
    expect(written).toEqual([]);
  });

  it("needs an allergen answer and the free-food safety confirmation", async () => {
    expect(await submitPostFood({ status: "idle" }, postForm({ allergens: [] }))).toMatchObject({
      field: "allergens",
    });
    expect(await submitPostFood({ status: "idle" }, postForm({ kind: "free" }))).toMatchObject({
      field: "safeToEat",
    });
  });
});

describe("editing food", () => {
  it("saves an unchanged form without altering price, time or allergens", async () => {
    const pickupUntil = tomorrow();
    selects = [
      [{
        id: LISTING_ID, shopId: SHOP_ID, name: "Bread", kind: "discount", status: "available",
        price: "1500.00", originalPrice: "3500.00", quantityLeft: 4, pickupUntil,
        allergens: ["wheat", "sesame"], description: null, safeToEat: false,
      }],
      [{ name: "Shwe Bakery" }],
    ];
    const food = (await getSellerFoodForEdit(LISTING_ID))!;
    const state = await submitFoodEdit(
      { status: "idle" },
      form({
        listingId: food.id, kind: food.kind, name: food.name, normalPrice: food.normalPrice,
        yourPrice: food.yourPrice, quantity: String(food.quantity), pickupTime: food.pickupTime,
        allergens: food.allergens, otherAllergens: food.otherAllergens,
      }),
    );
    expect(state.status).toBe("saved");
    expect(written[0]).toMatchObject({
      price: "1500", originalPrice: "3500", pickupUntil, allergens: ["wheat", "sesame"],
    });
  });
});

describe("form helpers", () => {
  it("reads database prices without gaining zeros", () => {
    expect(formatKs("1500.00")).toBe("1,500");
    expect(parseKs("1,500.00")).toBe(1500);
    expect(parseKs("1.500")).toBe(1500);
  });

  it("combines, splits and describes allergens", () => {
    expect(combineAllergens(["none"], "sesame")).toEqual(["sesame"]);
    expect(combineAllergens(["none"], " ")).toEqual(["none"]);
    expect(splitAllergens(["milk", "sesame", "celery"])).toEqual({ chips: ["milk"], other: "sesame, celery" });
    expect(allergenNote(["milk", "sesame"])).toBe("Allergens: Milk, sesame");
    expect(allergenNote(["none"])).toBe("No known allergens");
    expect(allergenNote([])).toBe("No allergens listed");
  });
});
