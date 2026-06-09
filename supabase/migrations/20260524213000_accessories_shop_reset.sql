create extension if not exists pgcrypto;

drop trigger if exists on_auth_user_created on auth.users;

drop policy if exists "product images public read" on storage.objects;
drop policy if exists "product images admin insert" on storage.objects;
drop policy if exists "product images admin update" on storage.objects;
drop policy if exists "product images admin delete" on storage.objects;
drop policy if exists "product images bucket public read" on storage.objects;
drop policy if exists "product images bucket admin insert" on storage.objects;
drop policy if exists "product images bucket admin update" on storage.objects;
drop policy if exists "product images bucket admin delete" on storage.objects;

drop table if exists public.inventory_movements cascade;
drop table if exists public.admin_tasks cascade;
drop table if exists public.order_items cascade;
drop table if exists public.orders cascade;
drop table if exists public.cart_items cascade;
drop table if exists public.carts cascade;
drop table if exists public.product_images cascade;
drop table if exists public.products cascade;
drop table if exists public.categories cascade;
drop table if exists public.profiles cascade;

drop function if exists public.handle_new_user();
drop function if exists public.is_admin();
drop function if exists public.touch_updated_at();
drop function if exists public.set_updated_at();

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  phone text,
  city text,
  birth_date date,
  newsletter_opt_in boolean not null default true,
  events_opt_in boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  slug text not null unique,
  name text not null,
  description text,
  details text,
  price numeric(12, 2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  material text,
  color text,
  sku text,
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'ordered', 'abandoned')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cart_id, product_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  public_token uuid not null default gen_random_uuid() unique,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  payment_method text not null default 'cash_on_delivery',
  total numeric(12, 2) not null default 0 check (total >= 0),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  city text not null,
  address text not null,
  delivery_note text,
  admin_note text,
  email_status text not null default 'pending' check (email_status in ('pending', 'sent', 'failed', 'not_configured')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_image text,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  line_total numeric(12, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  actor_id uuid references auth.users(id) on delete set null,
  delta integer not null,
  reason text not null,
  note text,
  created_at timestamptz not null default now()
);

create table public.admin_tasks (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references auth.users(id) on delete set null,
  admin_email text not null,
  title text not null,
  description text,
  created_by uuid references auth.users(id) on delete set null,
  email_status text not null default 'pending' check (email_status in ('pending', 'sent', 'failed', 'not_configured')),
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger products_set_updated_at before update on public.products for each row execute function public.set_updated_at();
create trigger carts_set_updated_at before update on public.carts for each row execute function public.set_updated_at();
create trigger cart_items_set_updated_at before update on public.cart_items for each row execute function public.set_updated_at();
create trigger orders_set_updated_at before update on public.orders for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name', 'customer')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.admin_tasks enable row level security;

create policy "profiles own or admin read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles own update" on public.profiles for update using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
create policy "categories public read" on public.categories for select using (true);
create policy "categories admin write" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "products public active read" on public.products for select using (active = true or public.is_admin());
create policy "products admin write" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "product images public read" on public.product_images for select using (true);
create policy "product images admin write" on public.product_images for all using (public.is_admin()) with check (public.is_admin());
create policy "carts owner read write" on public.carts for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
create policy "cart items owner read write" on public.cart_items for all using (
  public.is_admin() or exists (select 1 from public.carts where carts.id = cart_items.cart_id and carts.user_id = auth.uid())
) with check (
  public.is_admin() or exists (select 1 from public.carts where carts.id = cart_items.cart_id and carts.user_id = auth.uid())
);
create policy "orders own read" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "orders admin write" on public.orders for all using (public.is_admin()) with check (public.is_admin());
create policy "order items own read" on public.order_items for select using (
  public.is_admin() or exists (select 1 from public.orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
);
create policy "inventory admin read" on public.inventory_movements for select using (public.is_admin());
create policy "inventory admin insert" on public.inventory_movements for insert with check (public.is_admin());
create policy "admin tasks admin read" on public.admin_tasks for select using (public.is_admin());
create policy "admin tasks admin insert" on public.admin_tasks for insert with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "product images bucket public read" on storage.objects for select using (bucket_id = 'product-images');
create policy "product images bucket admin insert" on storage.objects for insert with check (bucket_id = 'product-images' and public.is_admin());
create policy "product images bucket admin update" on storage.objects for update using (bucket_id = 'product-images' and public.is_admin()) with check (bucket_id = 'product-images' and public.is_admin());
create policy "product images bucket admin delete" on storage.objects for delete using (bucket_id = 'product-images' and public.is_admin());

insert into public.categories (id, name, slug, description)
values
  ('10000000-0000-0000-0000-000000000001', 'Bijoux', 'bijoux', 'Bagues, colliers, bracelets et boucles elegantes.'),
  ('10000000-0000-0000-0000-000000000002', 'Montres', 'montres', 'Montres habillees, sport chic et pieces cadeau.'),
  ('10000000-0000-0000-0000-000000000003', 'Sacs', 'sacs', 'Sacs, pochettes et petite maroquinerie.'),
  ('10000000-0000-0000-0000-000000000004', 'Accessoires', 'accessoires', 'Lunettes, foulards et details de style.');

insert into public.products (category_id, slug, name, description, details, price, stock, image_url, material, color, sku, featured, active)
values
  ('10000000-0000-0000-0000-000000000001', 'collier-atlas-lumineux', 'Collier Atlas Lumineux', 'Collier raffine en or jaune 18k avec details diamants.', 'Finition haute joaillerie, chaine ajustable, emballage signature LuxeAccess et certificat inclus.', 12500, 18, 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=90', 'Or jaune 18k, diamants', 'Or classique', 'LA-COL-001', true, true),
  ('10000000-0000-0000-0000-000000000002', 'montre-chronographe-heritage', 'Montre Chronographe Heritage', 'Montre chronographe en cuir brun, cadran noir et boitier dore.', 'Mouvement quartz premium, bracelet cuir interchangeable, verre mineral renforce et garantie boutique LuxeAccess.', 24800, 9, 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=1200&q=90', 'Cuir brun et acier dore', 'Or classique', 'LA-MON-002', true, true),
  ('10000000-0000-0000-0000-000000000003', 'bracelet-clou-oria', 'Bracelet Clou Oria', 'Bracelet jonc dore aux lignes minimales et finition miroir.', 'Or vermeil poli, forme ouverte confortable, ecrin LuxeAccess inclus.', 6300, 12, 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=1200&q=90', 'Or vermeil', 'Or classique', 'LA-BRA-003', true, true),
  ('10000000-0000-0000-0000-000000000004', 'bague-eternite', 'Bague Eternite', 'Bague lumineuse en or blanc, sertissage pierre centrale.', 'Or blanc 18k, pierre centrale sertie griffes, polissage miroir et certificat inclus.', 24000, 24, 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1200&q=90', 'Or blanc 18k', 'Argent', 'LA-BAG-004', false, true);
