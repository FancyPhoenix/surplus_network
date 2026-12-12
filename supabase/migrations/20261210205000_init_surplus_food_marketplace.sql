create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shops (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text,
  phone text,
  address text,
  city text,
  region text,
  postal_code text,
  country_code text check (country_code is null or country_code ~ '^[A-Z]{2}$'),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  latitude numeric(9, 6) check (latitude between -90 and 90),
  longitude numeric(9, 6) check (longitude between -180 and 180),
  is_active boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shop_members (
  shop_id uuid not null references public.shops (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('owner', 'staff')),
  created_at timestamptz not null default now(),
  primary key (shop_id, user_id)
);

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete restrict,
  name text not null check (length(trim(name)) > 0),
  description text,
  category text not null check (length(trim(category)) > 0),
  price numeric(10, 2) not null check (price >= 0),
  original_price numeric(10, 2) check (
    original_price is null or original_price >= price
  ),
  quantity_available integer not null check (quantity_available >= 0),
  quantity_unit text not null default 'item',
  pickup_start timestamptz not null,
  pickup_end timestamptz not null,
  expires_at timestamptz,
  status text not null default 'draft'
    check (status in ('draft', 'active', 'sold_out', 'expired', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint listings_pickup_window check (pickup_end > pickup_start),
  constraint listings_expiry_after_pickup check (
    expires_at is null or expires_at >= pickup_end
  ),
  unique (id, shop_id)
);

create table public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  storage_path text not null unique,
  position integer not null default 0 check (position >= 0),
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles (id) on delete restrict,
  shop_id uuid not null references public.shops (id) on delete restrict,
  status text not null default 'reserved'
    check (status in ('reserved', 'confirmed', 'ready', 'completed', 'cancelled', 'expired')),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  reservation_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, shop_id)
);

create table public.order_items (
  order_id uuid not null,
  listing_id uuid not null,
  shop_id uuid not null,
  item_name text not null check (length(trim(item_name)) > 0),
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  primary key (order_id, listing_id),
  foreign key (order_id, shop_id)
    references public.orders (id, shop_id) on delete cascade,
  foreign key (listing_id, shop_id)
    references public.listings (id, shop_id) on delete restrict
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique,
  shop_id uuid not null,
  rating smallint not null check (rating between 1 and 5),
  comment text check (comment is null or length(comment) <= 2000),
  created_at timestamptz not null default now(),
  foreign key (order_id, shop_id)
    references public.orders (id, shop_id) on delete cascade
);

create index shop_members_user_id_idx on public.shop_members (user_id);
create index listings_shop_status_idx on public.listings (shop_id, status);
create index listings_active_pickup_idx
  on public.listings (pickup_end)
  where status = 'active' and quantity_available > 0;
create index listing_images_listing_position_idx
  on public.listing_images (listing_id, position);
create index orders_buyer_created_idx on public.orders (buyer_id, created_at desc);
create index orders_shop_created_idx on public.orders (shop_id, created_at desc);
create index order_items_listing_id_idx on public.order_items (listing_id);
create index reviews_shop_created_idx on public.reviews (shop_id, created_at desc);

create function public.is_shop_member(target_shop_id uuid, allowed_roles text[] default null)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.shop_members as membership
    where membership.shop_id = target_shop_id
      and membership.user_id = (select auth.uid())
      and (
        allowed_roles is null
        or membership.role = any (allowed_roles)
      )
  );
$$;

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'display_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

insert into public.profiles (id, display_name)
select
  id,
  nullif(raw_user_meta_data ->> 'display_name', '')
from auth.users
on conflict (id) do nothing;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger shops_set_updated_at
  before update on public.shops
  for each row execute function public.set_updated_at();

create trigger listings_set_updated_at
  before update on public.listings
  for each row execute function public.set_updated_at();

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.shops enable row level security;
alter table public.shop_members enable row level security;
alter table public.listings enable row level security;
alter table public.listing_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Active shops and shop members can read shops"
  on public.shops for select to anon, authenticated
  using (
    is_active
    or created_by = (select auth.uid())
    or public.is_shop_member(id, array['owner', 'staff'])
  );

create policy "Authenticated users can create shops"
  on public.shops for insert to authenticated
  with check (created_by = (select auth.uid()));

create policy "Shop members can update their shops"
  on public.shops for update to authenticated
  using (public.is_shop_member(id, array['owner', 'staff']))
  with check (public.is_shop_member(id, array['owner', 'staff']));

create policy "Users and shop owners can read memberships"
  on public.shop_members for select to authenticated
  using (
    user_id = (select auth.uid())
    or public.is_shop_member(shop_id, array['owner'])
  );

create policy "Shop creator can add their initial owner membership"
  on public.shop_members for insert to authenticated
  with check (
    (
      user_id = (select auth.uid())
      and role = 'owner'
      and exists (
        select 1 from public.shops as shop
        where shop.id = shop_id and shop.created_by = (select auth.uid())
      )
    )
    or public.is_shop_member(shop_id, array['owner'])
  );

create policy "Shop owners can update memberships"
  on public.shop_members for update to authenticated
  using (public.is_shop_member(shop_id, array['owner']))
  with check (public.is_shop_member(shop_id, array['owner']));

create policy "Shop owners can remove memberships"
  on public.shop_members for delete to authenticated
  using (public.is_shop_member(shop_id, array['owner']));

create policy "Public can read active listings and members can read their listings"
  on public.listings for select to anon, authenticated
  using (
    (
      status = 'active'
      and quantity_available > 0
      and pickup_end > now()
      and exists (
        select 1 from public.shops as shop
        where shop.id = shop_id and shop.is_active
      )
    )
    or public.is_shop_member(shop_id, array['owner', 'staff'])
  );

create policy "Shop members can create listings"
  on public.listings for insert to authenticated
  with check (public.is_shop_member(shop_id, array['owner', 'staff']));

create policy "Shop members can update listings"
  on public.listings for update to authenticated
  using (public.is_shop_member(shop_id, array['owner', 'staff']))
  with check (public.is_shop_member(shop_id, array['owner', 'staff']));

create policy "Users can read images for visible listings"
  on public.listing_images for select to anon, authenticated
  using (
    exists (
      select 1 from public.listings as listing
      where listing.id = listing_id
    )
  );

create policy "Shop members can add listing images"
  on public.listing_images for insert to authenticated
  with check (
    exists (
      select 1 from public.listings as listing
      where listing.id = listing_id
        and public.is_shop_member(listing.shop_id, array['owner', 'staff'])
    )
  );

create policy "Shop members can update listing images"
  on public.listing_images for update to authenticated
  using (
    exists (
      select 1 from public.listings as listing
      where listing.id = listing_id
        and public.is_shop_member(listing.shop_id, array['owner', 'staff'])
    )
  )
  with check (
    exists (
      select 1 from public.listings as listing
      where listing.id = listing_id
        and public.is_shop_member(listing.shop_id, array['owner', 'staff'])
    )
  );

create policy "Shop members can delete listing images"
  on public.listing_images for delete to authenticated
  using (
    exists (
      select 1 from public.listings as listing
      where listing.id = listing_id
        and public.is_shop_member(listing.shop_id, array['owner', 'staff'])
    )
  );

create policy "Buyers and shop members can read orders"
  on public.orders for select to authenticated
  using (
    buyer_id = (select auth.uid())
    or public.is_shop_member(shop_id, array['owner', 'staff'])
  );

create policy "Buyers and shop members can read order items"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders as order_record
      where order_record.id = order_id
    )
  );

create policy "Anyone can read reviews"
  on public.reviews for select to anon, authenticated
  using (true);

create policy "Buyers can review completed orders"
  on public.reviews for insert to authenticated
  with check (
    exists (
      select 1
      from public.orders as order_record
      where order_record.id = order_id
        and order_record.shop_id = reviews.shop_id
        and order_record.buyer_id = (select auth.uid())
        and order_record.status = 'completed'
    )
  );

comment on table public.orders is
  'Order creation and status changes should use a server-side transaction so listing inventory stays consistent.';

grant execute on function public.is_shop_member(uuid, text[]) to anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.shops to authenticated;
grant select, insert, update, delete on public.shop_members to authenticated;
grant select, insert, update on public.listings to authenticated;
grant select, insert, update, delete on public.listing_images to authenticated;
grant select on public.orders, public.order_items to authenticated;
grant select (id, shop_id, rating, comment, created_at) on public.reviews to anon, authenticated;
grant insert (order_id, shop_id, rating, comment) on public.reviews to authenticated;
grant select on public.shops, public.listings, public.listing_images to anon;
