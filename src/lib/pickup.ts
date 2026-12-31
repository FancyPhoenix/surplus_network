/**
 * In-person pickup verification, server-only.
 *
 * A buyer generates a 6-digit code for a live listing. The shop receives an
 * in-app notification with a different 6-digit code of its own. At the counter
 * the shop enters the buyer's code and how many items were collected (which
 * deducts that quantity and marks the post sold out only when none are left),
 * and the buyer enters the shop's code (which unlocks reviews and reports).
 * Both sides must match before a pickup counts as verified.
 *
 * Shop members can never generate or confirm a buyer pickup code for their own
 * shop, so a shop cannot buy its own food.
 */

import { and, desc, eq, isNotNull, isNull, ne } from "drizzle-orm";
import { getDb } from "@/db";
import {
  listings,
  orderItems,
  orders,
  pickupVerifications,
  profiles,
  shopMembers,
  shops,
} from "@/db/schema";
import { isUuid } from "@/lib/api/validation";
import { generatePickupTokens, isPickupVerified, normalizeToken } from "./pickup-tokens";

type Db = ReturnType<typeof getDb>;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
type Queryable = Pick<Db, "select">;

export type PickupResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; message: string };

export type BuyerPickupState = {
  /** True when the buyer may generate (or rotate, before confirmation) a code. */
  canGenerate: boolean;
  /** Never contains the shop's code. */
  verification: {
    buyerToken: string;
    shopConfirmed: boolean;
    buyerConfirmed: boolean;
    verified: boolean;
  } | null;
  canReview: boolean;
  canReport: boolean;
  blockedReason: "sign-in" | "own-shop" | "not-available" | null;
};

export type ShopPickupRequest = {
  id: string;
  listingId: string;
  listingName: string;
  buyerName: string;
  shopToken: string;
  shopConfirmed: boolean;
  buyerConfirmed: boolean;
  verified: boolean;
  canMarkSoldOut: boolean;
  quantityLeft: number;
};

async function isShopMemberIn(
  db: Queryable,
  userId: string,
  shopId: string,
): Promise<boolean> {
  if (!isUuid(userId) || !isUuid(shopId)) return false;
  const [row] = await db
    .select({ userId: shopMembers.userId })
    .from(shopMembers)
    .where(and(eq(shopMembers.userId, userId), eq(shopMembers.shopId, shopId)))
    .limit(1);
  return Boolean(row);
}

/** True when the user belongs to the shop that posted this listing. */
export async function isShopMemberOfListingShop(
  userId: string,
  listingId: string,
): Promise<boolean> {
  if (!isUuid(userId) || !isUuid(listingId)) return false;
  const [row] = await getDb()
    .select({ shopId: listings.shopId })
    .from(listings)
    .where(eq(listings.id, listingId))
    .limit(1);
  return row ? isShopMemberIn(getDb(), userId, row.shopId) : false;
}

async function createCompletedOrder(
  tx: Tx,
  verification: {
    id: string;
    listingId: string;
    buyerId: string;
    shopId: string;
  },
  price: string | null,
): Promise<void> {
  const total = price ?? "0.00";
  const [order] = await tx
    .insert(orders)
    .values({
      buyerId: verification.buyerId,
      shopId: verification.shopId,
      status: "completed",
      totalAmount: total,
    })
    .returning({ id: orders.id });

  await tx.insert(orderItems).values({
    orderId: order.id,
    listingId: verification.listingId,
    quantity: 1,
    unitPrice: total,
  });

  await tx
    .update(pickupVerifications)
    .set({ orderId: order.id })
    .where(eq(pickupVerifications.id, verification.id));
}

/** What the signed-in buyer can do on a food detail page. */
export async function getBuyerPickupState(
  listingId: string,
  buyerId: string | null,
): Promise<BuyerPickupState> {
  const signedOut: BuyerPickupState = {
    canGenerate: false,
    verification: null,
    canReview: false,
    canReport: false,
    blockedReason: "sign-in",
  };
  if (!isUuid(listingId) || !buyerId) return signedOut;

  const db = getDb();
  const [listing] = await db
    .select({
      id: listings.id,
      shopId: listings.shopId,
      status: listings.status,
      quantityLeft: listings.quantityLeft,
      pickupUntil: listings.pickupUntil,
      isApproved: shops.isApproved,
    })
    .from(listings)
    .innerJoin(shops, eq(listings.shopId, shops.id))
    .where(eq(listings.id, listingId))
    .limit(1);

  if (!listing) return { ...signedOut, blockedReason: "not-available" };

  const ownShop = await isShopMemberIn(db, buyerId, listing.shopId);
  const onOffer =
    listing.isApproved &&
    listing.status === "available" &&
    Number(listing.quantityLeft) > 0 &&
    listing.pickupUntil.getTime() > Date.now();

  const [row] = await db
    .select()
    .from(pickupVerifications)
    .where(
      and(
        eq(pickupVerifications.listingId, listingId),
        eq(pickupVerifications.buyerId, buyerId),
      ),
    )
    .limit(1);

  const verified = Boolean(row && isPickupVerified(row) && !ownShop);
  const hasPendingVerification = Boolean(row && !verified && !ownShop);
  return {
    canGenerate: !ownShop && onOffer && (!row || !row.shopConfirmedAt),
    verification: row
      ? {
          buyerToken: row.buyerToken,
          shopConfirmed: Boolean(row.shopConfirmedAt),
          buyerConfirmed: Boolean(row.buyerConfirmedAt),
          verified,
        }
      : null,
    canReview: verified,
    canReport: verified,
    // Keep the pickup card visible for a buyer who already has a code, even if
    // the listing sold out/expired after the shop confirmed their side.
    blockedReason: ownShop
      ? "own-shop"
      : onOffer || hasPendingVerification || verified
        ? null
        : "not-available",
  };
}

/**
 * Creates (or rotates an unconfirmed) pickup code pair. Only the buyer's code
 * is returned here; the shop's code is kept for the shop's notification.
 */
export async function generateBuyerPickupToken(
  listingId: string,
  buyerId: string,
): Promise<PickupResult<{ buyerToken: string }>> {
  if (!isUuid(listingId) || !isUuid(buyerId)) {
    return { ok: false, message: "This post no longer exists." };
  }

  const db = getDb();
  return db.transaction(async (tx) => {
    // Serialize codes generated for the same post.
    await tx
      .select({ id: listings.id })
      .from(listings)
      .where(eq(listings.id, listingId))
      .for("update");

    const [listing] = await tx
      .select({
        id: listings.id,
        shopId: listings.shopId,
        status: listings.status,
        quantityLeft: listings.quantityLeft,
        pickupUntil: listings.pickupUntil,
        isApproved: shops.isApproved,
      })
      .from(listings)
      .innerJoin(shops, eq(listings.shopId, shops.id))
      .where(eq(listings.id, listingId))
      .limit(1);

    if (!listing) return { ok: false as const, message: "This post no longer exists." };
    if (await isShopMemberIn(tx, buyerId, listing.shopId)) {
      return { ok: false as const, message: "You can’t pick up food from your own shop." };
    }
    if (
      !listing.isApproved ||
      listing.status !== "available" ||
      Number(listing.quantityLeft) <= 0 ||
      listing.pickupUntil.getTime() <= Date.now()
    ) {
      return { ok: false as const, message: "This post is no longer available for pickup." };
    }

    const [existing] = await tx
      .select()
      .from(pickupVerifications)
      .where(
        and(
          eq(pickupVerifications.listingId, listingId),
          eq(pickupVerifications.buyerId, buyerId),
        ),
      )
      .for("update")
      .limit(1);

    // Never rotate a code the shop has already matched.
    if (existing?.shopConfirmedAt) {
      return { ok: true as const, data: { buyerToken: existing.buyerToken } };
    }

    const tokens = generatePickupTokens();
    if (existing) {
      await tx
        .update(pickupVerifications)
        .set({
          buyerToken: tokens.buyerToken,
          shopToken: tokens.shopToken,
          buyerConfirmedAt: null,
          verifiedAt: null,
          orderId: null,
          updatedAt: new Date(),
        })
        .where(eq(pickupVerifications.id, existing.id));
    } else {
      await tx.insert(pickupVerifications).values({
        listingId,
        buyerId,
        buyerToken: tokens.buyerToken,
        shopToken: tokens.shopToken,
      });
    }

    return { ok: true as const, data: { buyerToken: tokens.buyerToken } };
  });
}

/** The shop's in-app pickup notifications, including its own 6-digit codes. */
export async function getShopPickupRequests(
  shopId: string,
): Promise<ShopPickupRequest[]> {
  if (!isUuid(shopId)) return [];

  const rows = await getDb()
    .select({
      verification: pickupVerifications,
      listingName: listings.name,
      listingStatus: listings.status,
      quantityLeft: listings.quantityLeft,
      pickupUntil: listings.pickupUntil,
      buyerName: profiles.displayName,
    })
    .from(pickupVerifications)
    .innerJoin(listings, eq(pickupVerifications.listingId, listings.id))
    .innerJoin(profiles, eq(pickupVerifications.buyerId, profiles.id))
    .where(eq(listings.shopId, shopId))
    .orderBy(desc(pickupVerifications.createdAt))
    .limit(20);

  return rows.map(
    ({ verification, listingName, listingStatus, quantityLeft, pickupUntil, buyerName }) => ({
      id: verification.id,
      listingId: verification.listingId,
      listingName,
      buyerName,
      shopToken: verification.shopToken,
      shopConfirmed: Boolean(verification.shopConfirmedAt),
      buyerConfirmed: Boolean(verification.buyerConfirmedAt),
      verified: isPickupVerified(verification),
      canMarkSoldOut:
        !verification.shopConfirmedAt &&
        listingStatus === "available" &&
        Number(quantityLeft) > 0 &&
        pickupUntil.getTime() > Date.now(),
      quantityLeft: Number(quantityLeft),
    }),
  );
}

/** Whole number of items collected in one pickup, between 1 and what is left. */
export function parsePickupQuantity(
  raw: unknown,
  available: number,
): { ok: true; quantity: number } | { ok: false; message: string } {
  const quantity =
    raw === undefined
      ? 1
      : typeof raw === "number"
        ? raw
        : Number(String(raw).trim());
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > available) {
    return { ok: false, message: `Choose a quantity between 1 and ${available}.` };
  }
  return { ok: true, quantity };
}

/**
 * The shop enters the buyer's 6-digit code and the number of items collected.
 * On a match, that quantity is deducted (marking the post sold out only when
 * the last item is gone) and the shop's confirmation is recorded. The pickup
 * is fully verified if the buyer has already entered the shop's code.
 */
export async function markListingSoldOutWithToken(input: {
  listingId: string;
  shopId: string;
  buyerToken: unknown;
  quantity?: unknown;
}): Promise<
  PickupResult<{
    verified: boolean;
    listingName: string;
    quantityLeft: number;
    quantitySold: number;
  }>
> {
  const { listingId, shopId } = input;
  const buyerToken = normalizeToken(input.buyerToken);
  if (!isUuid(listingId) || !isUuid(shopId)) {
    return { ok: false, message: "This post no longer exists." };
  }
  if (!buyerToken) {
    return { ok: false, message: "Enter the 6-digit code the buyer showed you." };
  }

  const db = getDb();
  return db.transaction(async (tx) => {
    await tx
      .select({ id: listings.id })
      .from(listings)
      .where(eq(listings.id, listingId))
      .for("update");

    const [listing] = await tx
      .select()
      .from(listings)
      .where(and(eq(listings.id, listingId), eq(listings.shopId, shopId)))
      .limit(1);

    if (!listing) return { ok: false as const, message: "This post no longer exists." };
    if (listing.status === "archived") {
      return { ok: false as const, message: "This post is hidden and can’t be marked sold out." };
    }
    if (listing.pickupUntil.getTime() <= Date.now()) {
      return { ok: false as const, message: "This post’s pick-up time has ended." };
    }
    if (Number(listing.quantityLeft) <= 0 || listing.status === "sold_out") {
      return { ok: false as const, message: "This post is already sold out." };
    }

    const [verification] = await tx
      .select()
      .from(pickupVerifications)
      .where(
        and(
          eq(pickupVerifications.listingId, listingId),
          eq(pickupVerifications.buyerToken, buyerToken),
          isNull(pickupVerifications.shopConfirmedAt),
        ),
      )
      .for("update")
      .limit(1);

    if (!verification) {
      return {
        ok: false as const,
        message: "That code doesn’t match a buyer’s pickup code for this post.",
      };
    }
    if (await isShopMemberIn(tx, verification.buyerId, shopId)) {
      return { ok: false as const, message: "Your own shop’s codes can’t verify a pickup." };
    }

    const quantityAvailable = Number(listing.quantityLeft);
    const parsedQuantity = parsePickupQuantity(input.quantity, quantityAvailable);
    if (!parsedQuantity.ok) return { ok: false as const, message: parsedQuantity.message };
    const quantitySold = parsedQuantity.quantity;

    const now = new Date();
    const bothConfirmed = Boolean(verification.buyerConfirmedAt);
    await tx
      .update(pickupVerifications)
      .set({
        shopConfirmedAt: now,
        ...(bothConfirmed ? { verifiedAt: now } : {}),
        updatedAt: now,
      })
      .where(eq(pickupVerifications.id, verification.id));

    if (bothConfirmed && !verification.orderId) {
      await createCompletedOrder(
        tx,
        {
          id: verification.id,
          listingId,
          buyerId: verification.buyerId,
          shopId,
        },
        listing.kind === "free" ? null : listing.price,
      );
    }

    const quantityLeft = quantityAvailable - quantitySold;
    await tx
      .update(listings)
      .set(
        quantityLeft === 0
          ? { status: "sold_out", soldOutAt: now, quantityLeft: 0 }
          : { quantityLeft, status: "available", soldOutAt: null },
      )
      .where(and(eq(listings.id, listingId), ne(listings.status, "archived")));

    return {
      ok: true as const,
      data: { verified: bothConfirmed, listingName: listing.name, quantityLeft, quantitySold },
    };
  });
}

/** The buyer enters the shop's 6-digit code to unlock reviews and reports. */
export async function confirmPickupWithShopToken(input: {
  listingId: string;
  buyerId: string;
  shopToken: unknown;
}): Promise<PickupResult<{ verified: boolean }>> {
  const { listingId, buyerId } = input;
  const shopToken = normalizeToken(input.shopToken);
  if (!isUuid(listingId) || !isUuid(buyerId)) {
    return { ok: false, message: "This post no longer exists." };
  }
  if (!shopToken) {
    return { ok: false, message: "Enter the 6-digit code the shop gave you." };
  }

  const db = getDb();
  return db.transaction(async (tx) => {
    const [verification] = await tx
      .select()
      .from(pickupVerifications)
      .where(
        and(
          eq(pickupVerifications.listingId, listingId),
          eq(pickupVerifications.buyerId, buyerId),
          eq(pickupVerifications.shopToken, shopToken),
        ),
      )
      .for("update")
      .limit(1);

    if (!verification) {
      return { ok: false as const, message: "That code doesn’t match the shop’s pickup code." };
    }

    const [listing] = await tx
      .select({ id: listings.id, shopId: listings.shopId, kind: listings.kind, price: listings.price })
      .from(listings)
      .where(eq(listings.id, listingId))
      .limit(1);
    if (!listing) return { ok: false as const, message: "This post no longer exists." };
    if (await isShopMemberIn(tx, buyerId, listing.shopId)) {
      return { ok: false as const, message: "You can’t verify a pickup from your own shop." };
    }

    const bothConfirmed = Boolean(verification.shopConfirmedAt);
    if (verification.buyerConfirmedAt) {
      return { ok: true as const, data: { verified: isPickupVerified(verification) } };
    }

    const now = new Date();
    await tx
      .update(pickupVerifications)
      .set({
        buyerConfirmedAt: now,
        ...(bothConfirmed ? { verifiedAt: now } : {}),
        updatedAt: now,
      })
      .where(eq(pickupVerifications.id, verification.id));

    if (bothConfirmed && !verification.orderId) {
      await createCompletedOrder(
        tx,
        {
          id: verification.id,
          listingId,
          buyerId,
          shopId: listing.shopId,
        },
        listing.kind === "free" ? null : listing.price,
      );
    }

    return { ok: true as const, data: { verified: bothConfirmed } };
  });
}

/** True when this buyer has verified an in-person pickup of the given post. */
export async function hasVerifiedPickupForListing(
  listingId: string,
  buyerId: string,
): Promise<boolean> {
  if (!isUuid(listingId) || !isUuid(buyerId)) return false;
  const [row] = await getDb()
    .select({ id: pickupVerifications.id })
    .from(pickupVerifications)
    .where(
      and(
        eq(pickupVerifications.listingId, listingId),
        eq(pickupVerifications.buyerId, buyerId),
        isNotNull(pickupVerifications.shopConfirmedAt),
        isNotNull(pickupVerifications.buyerConfirmedAt),
        isNotNull(pickupVerifications.verifiedAt),
      ),
    )
    .limit(1);
  return Boolean(row);
}

/** Verified pickup for a specific post, with the order backing its review. */
export async function getVerifiedPickupForListing(
  listingId: string,
  buyerId: string,
): Promise<{ orderId: string; shopId: string } | null> {
  if (!isUuid(listingId) || !isUuid(buyerId)) return null;
  const [row] = await getDb()
    .select({ orderId: pickupVerifications.orderId, shopId: listings.shopId })
    .from(pickupVerifications)
    .innerJoin(listings, eq(pickupVerifications.listingId, listings.id))
    .where(
      and(
        eq(pickupVerifications.listingId, listingId),
        eq(pickupVerifications.buyerId, buyerId),
        isNotNull(pickupVerifications.shopConfirmedAt),
        isNotNull(pickupVerifications.buyerConfirmedAt),
        isNotNull(pickupVerifications.verifiedAt),
        isNotNull(pickupVerifications.orderId),
      ),
    )
    .limit(1);
  return row?.orderId ? { orderId: row.orderId, shopId: row.shopId } : null;
}

/** Completed order from a verified pickup at this shop, for backing a review. */
export async function getVerifiedPickupOrder(input: {
  buyerId: string;
  shopId: string;
}): Promise<string | null> {
  if (!isUuid(input.buyerId) || !isUuid(input.shopId)) return null;
  const [row] = await getDb()
    .select({ orderId: pickupVerifications.orderId })
    .from(pickupVerifications)
    .innerJoin(listings, eq(pickupVerifications.listingId, listings.id))
    .where(
      and(
        eq(pickupVerifications.buyerId, input.buyerId),
        eq(listings.shopId, input.shopId),
        isNotNull(pickupVerifications.shopConfirmedAt),
        isNotNull(pickupVerifications.buyerConfirmedAt),
        isNotNull(pickupVerifications.verifiedAt),
        isNotNull(pickupVerifications.orderId),
      ),
    )
    .limit(1);
  return row?.orderId ?? null;
}
