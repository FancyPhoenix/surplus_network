import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { and, eq, isNull } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/admin";
import { shopPhotoUrl } from "@/lib/photos";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  const auth = await requireAdmin();
  if (auth instanceof Response) return auth;

  const db = getDb();
  const pending = await db
    .select({
      id: shops.id,
      name: shops.name,
      category: shops.category,
      address: shops.address,
      phone: shops.phone,
      photoUrl: shops.photoUrl,
      latitude: shops.latitude,
      longitude: shops.longitude,
      createdAt: shops.createdAt,
    })
    .from(shops)
    .where(and(eq(shops.isApproved, false), isNull(shops.rejectedAt)))
    .orderBy(shops.createdAt);

  const mapped = await Promise.all(pending.map(async (shop) => ({
    id: shop.id,
    name: shop.name,
    kind: shop.category,
    area: shop.address,
    submitted: new Date(shop.createdAt).toLocaleString(),
    address: shop.address,
    phone: shop.phone,
    email: "",
    // The database holds a storage key; the admin page gets a signed URL.
    photoUrl: await shopPhotoUrl(shop),
    locationSet: shop.latitude !== null && shop.longitude !== null,
  })));

  return Response.json({ shops: mapped }, { headers: NO_STORE });
}