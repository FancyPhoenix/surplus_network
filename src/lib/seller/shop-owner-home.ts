export type ListingKind = "discount" | "free";
export type ListingStatus = "live" | "hidden" | "last-one";
export type ShopApprovalStatus = "approved" | "pending";

export type ListingNotice = {
  tone: "danger" | "success";
  title: string;
  detail: string;
};

/**
 * One listing in the seller's manage list.
 * The status pill, price row, notice, stock stepper and footer are all driven
 * by these fields, so replacing the example data needs no component changes.
 */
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

/** A listing that is sold out or whose pick-up window has ended. */
export type EndedListing = {
  id: string;
  name: string;
  kind: ListingKind;
  kindLabel: string;
  priceLabel?: string;
  originalPriceLabel?: string;
  statusLabel: "Sold out" | "Time ended";
  pickupUntil: string;
  closedLabel: string;
  actionLabel: string;
};

export type PendingApproval = {
  bannerTitle: string;
  bannerDetail: string;
  locationTitle: string;
  locationTodo: string;
  locationDetail: string;
  locationButton: string;
  emptyTitle: string;
  emptyDetail: string;
};

/**
 * Everything the shop-owner home needs from the backend.
 *
 * The Figma approved and pending-approval screens share a shell but show
 * different bodies; `approvalStatus` selects which one renders. All copy lives
 * here so the backend can supply real values without component changes.
 */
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
};

const pendingApproval: PendingApproval = {
  bannerTitle: "Your shop is being verified",
  bannerDetail:
    "To keep fake shops off the app, an admin checks every new shop. You can post food as soon as you are approved (usually within 1 day).",
  locationTitle: "Set your shop location",
  locationTodo: "To do · needed before you can post",
  locationDetail:
    "Buyers use it to see how far you are and to get directions. Tap “I’m at my shop” next time you’re at your shop.",
  locationButton: "I’m at my shop",
  emptyTitle: "No food posted yet",
  emptyDetail: "Your live listings will show here.",
};

/**
 * Example values from the Figma "Shop Owner · Home" screens.
 * Replace this implementation with a shops/listings API call when the backend
 * is ready, keeping the return shape. Server components use this repository
 * directly; the HTTP entry point is `src/app/api/seller/shop-owner-home/route.ts`.
 */
export async function getShopOwnerHome(
  status: ShopApprovalStatus = "approved",
): Promise<ShopOwnerHome> {
  if (status === "pending") {
    return {
      shopName: "Shwe Bakery",
      approvalStatus: "pending",
      approvalLabel: "Pending approval",
      greeting: "Good evening, Shwe Bakery 👋",
      stats: {
        livePosts: 0,
        itemsLeft: 0,
        rescuedToday: 0,
      },
      impactLine: "Welcome! Your first rescued meal is coming soon.",
      postCta: {
        title: "Post extra food",
        detail: "Available after approval and shop location",
        disabled: true,
      },
      liveListings: [],
      endedListings: [],
      endedCount: 0,
      pending: pendingApproval,
    };
  }

  return {
    shopName: "Shwe Bakery",
    approvalStatus: "approved",
    approvalLabel: "Approved",
    greeting: "Good evening, Shwe Bakery 👋",
    stats: {
      livePosts: 3,
      itemsLeft: 14,
      rescuedToday: 22,
    },
    impactLine: "186 meals rescued since you joined — thank you!",
    postCta: {
      title: "Post extra food",
      detail: "Photo, price, quantity & pick-up time",
      disabled: false,
    },
    needsAttention: {
      title: "Needs your attention",
      subtitle: "Buyers reported this item",
    },
    attentionListing: {
      id: "fried-noodle-box",
      name: "Fried noodle box",
      kind: "discount",
      kindLabel: "Discount",
      priceLabel: "1,000 Ks",
      originalPriceLabel: "2,200 Ks",
      status: "hidden",
      statusLabel: "Hidden",
      quantity: 5,
      pickupUntil: "Pick up until 8:00 PM",
      updatedLabel: "Updated 25 min ago",
      notice: {
        tone: "danger",
        title: "Hidden from buyers · 3 reports",
        detail: "An admin is checking this item. You will see the result here.",
      },
    },
    liveListings: [
      {
        id: "chicken-puff-pastry-box",
        name: "Chicken puff pastry box",
        kind: "discount",
        kindLabel: "Discount",
        priceLabel: "1,500 Ks",
        originalPriceLabel: "3,500 Ks",
        status: "live",
        statusLabel: "Live",
        quantity: 4,
        pickupUntil: "Pick up until 8:30 PM",
        updatedLabel: "Updated 5 min ago",
      },
      {
        id: "day-old-bread-loaves",
        name: "Day-old bread loaves",
        kind: "free",
        kindLabel: "Free",
        priceLabel: "Giving away",
        status: "last-one",
        statusLabel: "Last one",
        quantity: 1,
        pickupUntil: "Pick up until 7:30 PM",
        updatedLabel: "Updated just now",
        notice: {
          tone: "success",
          title: "Safe to eat — confirmed by you",
          detail: "Buyers see “Shop confirmed safe to eat” on free food.",
        },
      },
      {
        id: "butter-cake-slices",
        name: "Butter cake slices",
        kind: "discount",
        kindLabel: "Discount",
        priceLabel: "900 Ks",
        originalPriceLabel: "2,000 Ks",
        status: "live",
        statusLabel: "Live",
        quantity: 9,
        pickupUntil: "Pick up until 9:00 PM",
        updatedLabel: "Updated 18 min ago",
      },
    ],
    endedListings: [
      {
        id: "chicken-puff-pastry-box-ended",
        name: "Chicken puff pastry box",
        kind: "discount",
        kindLabel: "Discount",
        priceLabel: "1,500 Ks",
        originalPriceLabel: "3,500 Ks",
        statusLabel: "Sold out",
        pickupUntil: "Pick up until 8:30 PM",
        closedLabel: "Sold out at 7:12 PM",
        actionLabel: "Post again",
      },
      {
        id: "day-old-bread-loaves-ended",
        name: "Day-old bread loaves",
        kind: "free",
        kindLabel: "Free",
        priceLabel: "Giving away",
        statusLabel: "Time ended",
        pickupUntil: "Pick up until 7:30 PM",
        closedLabel: "Ended at 7:30 PM · 1 not collected",
        actionLabel: "Post again",
      },
      {
        id: "butter-cake-slices-ended",
        name: "Butter cake slices",
        kind: "discount",
        kindLabel: "Discount",
        priceLabel: "900 Ks",
        originalPriceLabel: "2,000 Ks",
        statusLabel: "Sold out",
        pickupUntil: "Pick up until 9:00 PM",
        closedLabel: "Sold out at 6:05 PM",
        actionLabel: "Post again",
      },
    ],
    endedCount: 5,
    pending: pendingApproval,
  };
}

type QuantityResult =
  | { ok: true; quantity: number }
  | { ok: false; message: string };

type SoldOutResult = { ok: true } | { ok: false; message: string };

/**
 * Placeholder mutations for the stock stepper and "Mark sold out".
 * Replace the bodies with listing API calls; the actions and UI depend only on
 * these contracts, so they stay unchanged when the backend lands.
 */
export async function updateListingQuantity(
  listingId: string,
  quantity: number,
): Promise<QuantityResult> {
  // TODO: PATCH the new quantity to the listings API for this shop.
  if (!listingId || !Number.isInteger(quantity) || quantity < 0 || quantity > 99) {
    return { ok: false, message: "Quantity must be between 0 and 99." };
  }

  return { ok: true, quantity };
}

export async function markListingSoldOut(listingId: string): Promise<SoldOutResult> {
  // TODO: POST a "sold out" update to the listings API for this shop.
  if (!listingId) return { ok: false, message: "This post no longer exists." };

  return { ok: true };
}
