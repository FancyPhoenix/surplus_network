/**
 * Seeds a few test shops and food listings for local development.
 * Safe to re-run: it removes previous [SEED] rows for the seed owner.
 *
 *   npx tsx scripts/seed-local.ts
 */
import { config } from "dotenv";
import { eq } from "drizzle-orm";

config({ path: ".env.local" });

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing. Set it in .env.local.");
  }
  const { closeDb, getDb } = await import("../src/db");
  const { listings, profiles, shopMembers, shops } = await import("../src/db/schema");

  const db = getDb();
  const ownerName = "[SEED] Local Test Owner";
  try {
    // Clean previous seed data.
    const existing = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.displayName, ownerName));
    if (existing[0]) {
      const shopRows = await db.select({ id: shops.id }).from(shops).where(eq(shops.createdBy, existing[0].id));
      for (const srow of shopRows) {
        await db.delete(shops).where(eq(shops.id, srow.id));
      }
      await db.delete(profiles).where(eq(profiles.id, existing[0].id));
    }

    const [owner] = await db.insert(profiles).values({ displayName: ownerName }).returning();

    const shopRows = [
      { name: "[SEED] Golden Bakery", category: "bakery", address: "12 Bogyoke Rd, Yangon", phone: "09100000001", lat: "16.7764", lng: "96.1627" },
      { name: "[SEED] Green Mart", category: "grocery", address: "45 Inya Rd, Yangon", phone: "09100000002", lat: "16.8330", lng: "96.1350" },
      { name: "[SEED] Tea & Snacks", category: "cafe", address: "8 Anawrahta Rd, Yangon", phone: "09100000003", lat: "16.7740", lng: "96.1580" },
    ] as const;

    const created = [] as { id: string; name: string }[];
    for (const s of shopRows) {
      const [shop] = await db.insert(shops).values({
        createdBy: owner.id,
        name: s.name,
        category: s.category,
        currency: "MMK",
        address: s.address,
        phone: s.phone,
        latitude: s.lat,
        longitude: s.lng,
        isActive: true,
        isApproved: true,
        approvedAt: new Date(),
      }).returning();
      await db.insert(shopMembers).values({ shopId: shop.id, userId: owner.id, role: "owner" });
      created.push({ id: shop.id, name: shop.name });
    }

    const [bakery, mart, cafe] = created;
    const soon = new Date(Date.now() + 4 * 60 * 60 * 1000);
    const tomorrow = new Date(Date.now() + 26 * 60 * 60 * 1000);
    const listingRows = [
      { shopId: bakery.id, name: "Surprise bread bag (5 pcs)", kind: "discount" as const, price: "2500.00", originalPrice: "5000.00", quantityAvailable: 5, quantityLeft: 5, pickupUntil: soon, allergens: ["wheat", "milk"], description: "Fresh bread from this morning.", safeToEat: true },
      { shopId: bakery.id, name: "Butter croissant", kind: "discount" as const, price: "1500.00", originalPrice: "3000.00", quantityAvailable: 3, quantityLeft: 1, pickupUntil: soon, allergens: ["wheat", "milk", "butter"], description: "Last one left.", safeToEat: true },
      { shopId: mart.id, name: "Mixed veggie box", kind: "discount" as const, price: "2000.00", originalPrice: "4000.00", quantityAvailable: 4, quantityLeft: 4, pickupUntil: tomorrow, allergens: [], description: "Good vegetables, best before tomorrow.", safeToEat: false },
      { shopId: mart.id, name: "Free rice pack", kind: "free" as const, price: null, originalPrice: null, quantityAvailable: 2, quantityLeft: 2, pickupUntil: soon, allergens: [], description: "Leftover cooked rice, safe to eat.", safeToEat: true },
      { shopId: cafe.id, name: "Snack combo", kind: "discount" as const, price: "1800.00", originalPrice: "3500.00", quantityAvailable: 6, quantityLeft: 6, pickupUntil: tomorrow, allergens: ["peanuts"], description: "Tea snacks combo.", safeToEat: true },
    ];

    for (const l of listingRows) {
      await db.insert(listings).values({
        ...l,
        status: "available",
      });
    }

    console.log(`Seeded ${created.length} shops and ${listingRows.length} listings (owner: ${ownerName}).`);
    for (const s of created) console.log(`- ${s.name} (${s.id})`);
    console.log("Note: these are DB-only test rows (no Neon Auth login). Use them to browse/test pickup flows via the buyer UI/API.");
  } finally {
    await closeDb();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
