import { getDb } from "@/db";
import { shops, listings, reports } from "@/db/schema";
import { and, eq, isNull, ne } from "drizzle-orm";
import { reportReasons } from "@/lib/buyer/report";
import { isOnOffer } from "@/lib/listing";
import { isUuid } from "@/lib/api/validation";
import { formatShopDateTime, startOfShopDay } from "@/lib/time";
import { getCurrentShopId } from "./context";
import { getSellerState } from "./onboarding";

export type ListingKind = "discount" | "free";
export type ListingStatus = "live" | "hidden" | "last-one";
export type ShopApprovalStatus = "approved" | "pending" | "rejected";

export type ListingNotice = {
  tone: "danger" | "success";
  title: string;
  detail: string;
};

export type SellerListing = {
  id: string;
  name: string;
  kind: ListingKind;
  kindLabel: string;
  priceLabel?: string;
  originalPriceLabel?: string;
  status: ListingStatus;
  statusLabel: string;
  quantity: number;
  pickupUntil: string;
  updatedLabel: string;
  notice?: ListingNotice;
};

export type EndedListing = {
  id: string;
  name: string;
  kind: ListingKind;
  kindLabel: string;
  priceLabel?: string;
  originalPriceLabel?: string;
  statusLabel: "Sold out" | "Time ended" | "Hidden";
  pickupUntil: string;
  closedLabel: string;
  actionLabel: string;
};

/** The review banner shown until the shop is approved. */
export type PendingApproval = {
  tone: "warn" | "danger";
  bannerTitle: string;
  bannerDetail: string;
  /** Rejected shops: where to fix the details and resubmit. */
  bannerAction?: { label: string; href: string };
  emptyTitle: string;
  emptyDetail: string;
};

/** Shown while the shop has no location; posting needs one. */
export type LocationTodo = {
  title: string;
  todo: string;
  detail: string;
  button: string;
  href: string;
};

export type ShopOwnerHome = {
  shopName: string;
  approvalStatus: ShopApprovalStatus;
  approvalLabel: string;
  greeting: string;
  stats: {
    livePosts: number;
    itemsLeft: number;
    rescuedToday: number;
  };
  impactLine: string;
  postCta: {
    title: string;
    detail: string;
    disabled: boolean;
  };
  needsAttention?: {
    title: string;
    subtitle: string;
  };
  attentionListing?: SellerListing;
  liveListings: SellerListing[];
  endedListings: EndedListing[];
  endedCount: number;
  pending?: PendingApproval;
  locationTodo?: LocationTodo;
};

const pendingApproval: PendingApproval = {
  tone: "warn",
  bannerTitle: "Your shop is being verified",
  bannerDetail:
    "To keep fake shops off the app, an admin checks every new shop. You can post food as soon as you are approved (usually within 1 day).",
  emptyTitle: "No food posted yet",
  emptyDetail: "Your live listings will show here.",
};

/** Rejected: the admin's reason plus a way to fix and resubmit. */
function rejectedApproval(reason: string | null, canEdit: boolean): PendingApproval {
  const note = reason ? `Our team’s note: “${reason}”. ` : "";
  return {
    tone: "danger",
    bannerTitle: "Your shop wasn’t approved yet",
    bannerDetail: canEdit
      ? `${note}Fix your shop details and save them to send your shop for review again (usually within 1 day).`
      : `${note}Ask the shop owner to fix the shop details and send the shop for review again.`,
    ...(canEdit
      ? { bannerAction: { label: "Fix shop details", href: "/seller/profile/edit-shop-details" } }
      : {}),
    emptyTitle: "No food posted yet",
    emptyDetail: "Your live listings will show here.",
  };
}

const locationTodo: LocationTodo = {
  title: "Set your shop location",
  todo: "To do · needed before you can post",
  detail:
    "Buyers use it to see how far you are and to get directions. Tap “I’m at my shop” next time you’re at your shop.",
  button: "I’m at my shop",
  href: "/seller/profile/shop-location",
};

const approvalLabels: Record<ShopApprovalStatus, string> = {
  approved: "Approved",
  pending: "Pending approval",
  rejected: "Not approved",
};

function postCtaDetail(status: ShopApprovalStatus, hasLocation: boolean): string {
  if (status === "approved") {
    return hasLocation ? "Photo, price, quantity & pick-up time" : "Set your shop location first";
  }
  return hasLocation ? "Available after approval" : "Available after approval and shop location";
}

const kindLabelMap: Record<ListingKind, string> = {
  discount: "Discount",
  free: "Free",
};

function toSellerListing(listing: {
  id: string;
  name: string;
  kind: string;
  price: number | null | string | bigint;
  originalPrice: number | null | string | bigint;
  status: string;
  quantityAvailable: number;
  quantityLeft: number;
  pickupUntil: Date | string;
  updatedAt: Date | string;
  safeToEat: boolean;
}, reportedFor: string[]): SellerListing {
  const kind = listing.kind as ListingKind;
  const quantityLeft = Number(listing.quantityLeft);
  // Only listings on offer get here (see isOnOffer).
  const status: ListingStatus = quantityLeft === 1 ? "last-one" : "live";
  const statusLabel = quantityLeft === 1 ? "Last one" : "Live";

  const priceLabel =
    kind === "discount"
      ? `${Number(listing.price || 0).toLocaleString("en-US")} Ks`
      : "Giving away";
  const originalPriceLabel =
    kind === "discount" && listing.originalPrice
      ? `${Number(listing.originalPrice).toLocaleString("en-US")} Ks`
      : undefined;

  return {
    id: listing.id,
    name: listing.name,
    kind,
    kindLabel: kindLabelMap[kind],
    priceLabel,
    originalPriceLabel,
    status,
    statusLabel,
    quantity: quantityLeft,
    pickupUntil: `Pick up until ${formatShopDateTime(new Date(listing.pickupUntil))}`,
    updatedLabel: `Updated ${formatShopDateTime(new Date(listing.updatedAt))}`,
    ...(reportedFor.length > 0 ? { notice: reportNotice(reportedFor) } : {}),
  };
}

/** Tells the shop what buyers reported, never who reported it. */
function reportNotice(reasons: string[]): ListingNotice {
  const labels = [...new Set(reasons)].map(
    (reason) => reportReasons.find(({ value }) => value === reason)?.label ?? reason,
  );
  return {
    tone: "danger",
    title: reasons.length === 1 ? "1 open report" : `${reasons.length} open reports`,
    detail: `${labels.join(" · ")}. Check the post is correct.`,
  };
}

/** The signed-in seller's dashboard; the stage comes from the database. */
export async function getShopOwnerHome(): Promise<ShopOwnerHome> {
  const state = await getSellerState();
  if (!("shopId" in state)) return emptyHome("pending");
  const shopId = state.shopId;
  const status: ShopApprovalStatus = state.stage;

  const db = getDb();
  const shop = await db
    .select({
      id: shops.id,
      name: shops.name,
      isApproved: shops.isApproved,
    })
    .from(shops)
    .where(eq(shops.id, shopId))
    .limit(1);

  if (shop.length === 0) {
    return emptyHome(status);
  }

  const shopRow = shop[0];
  const shopName = shopRow.name;
  const isApproved = status === "approved";

  const allListings = await db
    .select()
    .from(listings)
    .where(eq(listings.shopId, shopRow.id));

  const now = new Date();
  const todayStart = startOfShopDay(now);

  const liveListingsData = allListings.filter((l) => isOnOffer(l, now));
  const endedListingsData = allListings.filter((l) => !isOnOffer(l, now));

  // Reports an admin hasn't dealt with yet, by listing.
  const openReports = await db
    .select({ listingId: reports.listingId, reason: reports.reason })
    .from(reports)
    .innerJoin(listings, eq(listings.id, reports.listingId))
    .where(and(eq(listings.shopId, shopRow.id), isNull(reports.resolvedAt)));
  const reasonsFor = (listingId: string) =>
    openReports.filter((r) => r.listingId === listingId).map((r) => r.reason);

  const rescuedToday = allListings.filter(
    (l) =>
      l.status === "sold_out" &&
      l.soldOutAt &&
      new Date(l.soldOutAt) >= todayStart,
  ).length;

  const liveListings = liveListingsData.map((l) => toSellerListing(l, reasonsFor(l.id)));
  const endedListings = endedListingsData.map((l) => {
    const kind = l.kind as ListingKind;
    const quantityLeft = Number(l.quantityLeft);
    const isSoldOut = quantityLeft <= 0;
    const isHidden = !isSoldOut && l.status === "archived";
    const priceLabel =
      kind === "discount"
        ? `${Number(l.price || 0).toLocaleString("en-US")} Ks`
        : "Giving away";
    const originalPriceLabel =
      kind === "discount" && l.originalPrice
        ? `${Number(l.originalPrice).toLocaleString("en-US")} Ks`
        : undefined;

    return {
      id: l.id,
      name: l.name,
      kind,
      kindLabel: kindLabelMap[kind],
      priceLabel,
      originalPriceLabel,
      statusLabel: (isSoldOut ? "Sold out" : isHidden ? "Hidden" : "Time ended") as EndedListing["statusLabel"],
      pickupUntil: `Pick up until ${formatShopDateTime(new Date(l.pickupUntil))}`,
      closedLabel: isSoldOut
        ? `Sold out at ${formatShopDateTime(new Date(l.soldOutAt || l.updatedAt))}`
        : isHidden
          ? "Buyers can’t see this post"
          : `Ended at ${formatShopDateTime(new Date(l.pickupUntil))} · ${quantityLeft} not collected`,
      actionLabel: "Post again",
    };
  });

  const attentionListing = liveListings.find((l) => l.notice);

  const totalItemsLeft = liveListings.reduce(
    (sum, l) => sum + l.quantity,
    0,
  );

  const home: ShopOwnerHome = {
    shopName,
    approvalStatus: status,
    approvalLabel: approvalLabels[status],
    greeting: `Good evening, ${shopName} 👋`,
    stats: {
      livePosts: liveListings.length,
      itemsLeft: totalItemsLeft,
      rescuedToday,
    },
    impactLine: `${rescuedToday} meals rescued today — thank you!`,
    postCta: {
      title: "Post extra food",
      detail: postCtaDetail(status, state.hasLocation),
      disabled: !(isApproved && state.hasLocation),
    },
    liveListings,
    endedListings,
    endedCount: endedListings.length,
  };

  if (!state.hasLocation) home.locationTodo = locationTodo;
  if (status === "rejected") {
    home.pending = rejectedApproval(state.rejectionReason, state.role !== "staff");
  } else if (!isApproved) {
    home.pending = pendingApproval;
  } else if (attentionListing) {
    home.needsAttention = {
      title: "Needs your attention",
      subtitle: "Buyers reported this item",
    };
    home.attentionListing = attentionListing;
  }

  return home;
}

function emptyHome(status: ShopApprovalStatus): ShopOwnerHome {
  return {
    shopName: "",
    approvalStatus: status,
    approvalLabel: approvalLabels[status],
    greeting: "Good evening 👋",
    stats: { livePosts: 0, itemsLeft: 0, rescuedToday: 0 },
    impactLine: "Welcome! Your first rescued meal is coming soon.",
    postCta: {
      title: "Post extra food",
      detail: postCtaDetail(status, false),
      disabled: true,
    },
    liveListings: [],
    endedListings: [],
    endedCount: 0,
    ...(status === "pending" ? { pending: pendingApproval } : {}),
    locationTodo,
  };
}

type QuantityResult =
  | { ok: true; quantity: number }
  | { ok: false; message: string };

type SoldOutResult = { ok: true } | { ok: false; message: string };

export async function updateListingQuantity(
  listingId: string,
  quantity: number,
): Promise<QuantityResult> {
  if (!isUuid(listingId)) {
    return { ok: false, message: "This post no longer exists." };
  }
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 99) {
    return { ok: false, message: "Quantity must be between 0 and 99." };
  }

  const shopId = await getCurrentShopId();
  if (!shopId) return { ok: false, message: "No shop found." };

  const db = getDb();
  const updated = await db
    .update(listings)
    .set({ quantityLeft: quantity, quantityAvailable: quantity })
    .where(and(eq(listings.id, listingId), eq(listings.shopId, shopId)))
    .returning({ id: listings.id });

  if (updated.length === 0) {
    return { ok: false, message: "This post no longer exists." };
  }

  return { ok: true, quantity };
}

export async function markListingSoldOut(listingId: string): Promise<SoldOutResult> {
  if (!isUuid(listingId)) {
    return { ok: false, message: "This post no longer exists." };
  }

  const shopId = await getCurrentShopId();
  if (!shopId) return { ok: false, message: "No shop found." };

  const db = getDb();
  const updated = await db
    .update(listings)
    .set({ status: "sold_out", soldOutAt: new Date(), quantityLeft: 0 })
    // Not for hidden posts: restocking a sold-out post would put it back on sale.
    .where(
      and(
        eq(listings.id, listingId),
        eq(listings.shopId, shopId),
        ne(listings.status, "archived"),
      ),
    )
    .returning({ id: listings.id });

  if (updated.length === 0) {
    return { ok: false, message: "This post no longer exists." };
  }

  return { ok: true };
}
