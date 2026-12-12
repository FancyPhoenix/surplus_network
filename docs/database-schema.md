# Database schema

Surplus Food Platform uses Supabase Postgres. The schema is split across two
migrations:

- `20261210205000_init_surplus_food_marketplace.sql` — core tables, RLS, indexes
- `20261210213000_core_marketplace_workflows.sql` — order workflows, history,
  pickup codes, profile visibility, favourites

## Entity overview

```
auth.users
  └─ profiles (1:1)
       ├─ shops.created_by
       ├─ shop_members (many-to-many with shops)
       ├─ orders.buyer_id
       └─ favorites (many-to-many with listings)

shops
  ├─ shop_members
  ├─ listings
  │    ├─ listing_images
  │    ├─ order_items
  │    └─ favorites
  ├─ orders
  │    ├─ order_items
  │    ├─ order_status_history
  │    └─ reviews (one per completed order)
  └─ reviews
```

## Tables

| Table | Purpose | Notes |
| --- | --- | --- |
| `profiles` | Public app identity for an `auth.users` row | Created automatically by `handle_new_user()` |
| `shops` | Storefront / seller | `slug` is URL-safe and unique; `is_active` gates public visibility |
| `shop_members` | Owner/staff membership | Composite primary key `(shop_id, user_id)` |
| `listings` | Surplus food offers | Inventory, pickup window, price, status |
| `listing_images` | Ordered images for a listing | `storage_path` points at Supabase Storage |
| `orders` | Buyer reservation/purchase | Written only through RPCs; includes `pickup_code` |
| `order_items` | Price/name snapshot per listing | Composite FKs keep items inside the order's shop |
| `order_status_history` | Append-only status audit | Written by triggers on `orders` |
| `reviews` | Shop rating after pickup | One review per order, only when `completed` |
| `favorites` | Buyer-saved listings | Per-user watchlist |

### Status values

`listings.status`: `draft`, `active`, `sold_out`, `expired`, `archived`

`orders.status`: `reserved`, `confirmed`, `ready`, `completed`, `cancelled`, `expired`

## Why these choices

- **UUID primary keys** keep IDs safe to expose in URLs and make client-side
  optimistic inserts possible.
- **`numeric(10, 2)` for money** avoids floating-point rounding errors. Each
  shop carries one ISO-4217 `currency`; orders copy it at creation time.
- **Snapshot fields on `order_items`** (`item_name`, `unit_price`) preserve what
  the buyer actually bought even if the listing is edited later.
- **Composite foreign keys** (`order_id, shop_id`) and (`listing_id, shop_id`)
  make it impossible to attach an item from another shop.
- **Server-side order writes.** RLS grants clients read-only access to orders and
  order items. `create_order()` locks listing rows and decrements inventory in
  one transaction, preventing overselling. Clients cannot forge prices or totals.
- **Append-only status history** gives buyers and shops a record of who changed
  an order and when.
- **Soft lifecycle for listings** (`status`) rather than deletes preserves order
  history and review references.

## Application workflows

### Create an order

```ts
const { data: orderId, error } = await supabase.rpc('create_order', {
  p_shop_id: shopId,
  p_items: [
    { listing_id: breadId, quantity: 2 },
    { listing_id: fruitId, quantity: 1 },
  ],
  p_reservation_minutes: 15,
})
```

The function validates the shop and every listing, snapshots names/prices,
computes the total from database prices, decrements stock, generates a
`pickup_code`, and sets `reservation_expires_at`. Any failure rolls the whole
order back.

### Shop order lifecycle

```ts
await supabase.rpc('update_order_status', {
  p_order_id: orderId,
  p_new_status: 'confirmed', // reserved -> confirmed -> ready -> completed
})
```

Cancellation is allowed from any non-terminal state:

```ts
await supabase.rpc('cancel_order', { p_order_id: orderId })
```

Buyers may cancel their own order; shop owners/staff may cancel orders for their
shop. Cancelling and expiring restore inventory.

### Expire abandoned reservations

Run this from a scheduled job (pg_cron, Edge Function cron, etc.):

```sql
select public.expire_stale_reservations();
```

It processes only reservations whose window has elapsed, returns their stock,
and writes `expired` to the status history. The function is granted to
`service_role` only.

Suggested pg_cron schedule:

```sql
select cron.schedule(
  'expire-stale-reservations',
  '* * * * *',
  $$select public.expire_stale_reservations();$$
);
```

### Favourites

```ts
await supabase
  .from('favorites')
  .insert({ user_id: user.id, listing_id: listingId })
```

RLS only allows a user to see and change their own favourites, and only for
listings they are allowed to see.

## Row-level security model

| Table | Read | Write |
| --- | --- | --- |
| `profiles` | Self; shop staff can read buyers who ordered from their shop | Self-update only |
| `shops` | Active shops (public); members see their own | Members |
| `shop_members` | Self; shop owners | Shop owners / initial creator |
| `listings` | Active, in-window listings with stock; members see all theirs | Shop members |
| `listing_images` | Anyone who can see the listing | Shop members |
| `orders` | Buyer or shop members | RPC only |
| `order_items` | Anyone who can see the order | RPC only |
| `order_status_history` | Anyone who can see the order | Triggers only |
| `reviews` | Public | Buyer of a completed order |
| `favorites` | Owner only | Owner only |

## Applying the schema

For a linked hosted project:

```bash
npx supabase db push
```

For a local stack:

```bash
npx supabase start
npx supabase db reset
```

## Possible next steps

These were intentionally left out of the core MVP:

- Normalized `categories` and `listing_tags` (dietary/allergen filters)
- `shop_hours` for opening hours separate from listing pickup windows
- Notification/outbox table for email or push delivery
- Payment intents, refunds, and shop payouts
- Listing moderation/audit tables
- Address book and geospatial search (PostGIS) for nearby listings
