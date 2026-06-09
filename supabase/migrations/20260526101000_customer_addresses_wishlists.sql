create table if not exists public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  city text not null,
  address_line text not null,
  delivery_note text,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create trigger customer_addresses_set_updated_at
  before update on public.customer_addresses
  for each row execute function public.set_updated_at();

alter table public.customer_addresses enable row level security;
alter table public.wishlists enable row level security;

drop policy if exists "customer addresses owner read" on public.customer_addresses;
drop policy if exists "customer addresses owner insert" on public.customer_addresses;
drop policy if exists "customer addresses owner update" on public.customer_addresses;
drop policy if exists "customer addresses owner delete" on public.customer_addresses;
drop policy if exists "customer addresses admin read" on public.customer_addresses;
drop policy if exists "wishlists owner read" on public.wishlists;
drop policy if exists "wishlists owner insert" on public.wishlists;
drop policy if exists "wishlists owner delete" on public.wishlists;

create policy "customer addresses owner read" on public.customer_addresses
  for select using (user_id = auth.uid());

create policy "customer addresses owner insert" on public.customer_addresses
  for insert with check (user_id = auth.uid());

create policy "customer addresses owner update" on public.customer_addresses
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "customer addresses owner delete" on public.customer_addresses
  for delete using (user_id = auth.uid());

create policy "customer addresses admin read" on public.customer_addresses
  for select using (public.is_admin());

create policy "wishlists owner read" on public.wishlists
  for select using (user_id = auth.uid());

create policy "wishlists owner insert" on public.wishlists
  for insert with check (user_id = auth.uid());

create policy "wishlists owner delete" on public.wishlists
  for delete using (user_id = auth.uid());

create index if not exists customer_addresses_user_id_idx
  on public.customer_addresses(user_id);

create index if not exists wishlists_user_id_idx
  on public.wishlists(user_id);
