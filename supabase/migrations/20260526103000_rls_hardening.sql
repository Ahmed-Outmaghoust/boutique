drop policy if exists "profiles own or admin read" on public.profiles;
drop policy if exists "profiles own update" on public.profiles;
drop policy if exists "orders own read" on public.orders;
drop policy if exists "orders admin write" on public.orders;
drop policy if exists "order items own read" on public.order_items;
drop policy if exists "inventory admin read" on public.inventory_movements;
drop policy if exists "inventory admin insert" on public.inventory_movements;
drop policy if exists "products public active read" on public.products;
drop policy if exists "products admin write" on public.products;
drop policy if exists "product images public read" on public.product_images;
drop policy if exists "product images admin write" on public.product_images;

create policy "profiles own or admin read" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

create policy "profiles own update" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

create policy "products public active read" on public.products
  for select using (active = true or public.is_admin());

create policy "products admin write" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

create policy "product images public read" on public.product_images
  for select using (
    exists (
      select 1 from public.products
      where products.id = product_images.product_id
        and (products.active = true or public.is_admin())
    )
  );

create policy "product images admin write" on public.product_images
  for all using (public.is_admin()) with check (public.is_admin());

create policy "orders own read" on public.orders
  for select using (user_id = auth.uid() or public.is_admin());

create policy "orders admin write" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

create policy "order items own read" on public.order_items
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = auth.uid()
    )
  );

create policy "inventory admin read" on public.inventory_movements
  for select using (public.is_admin());

create policy "inventory admin insert" on public.inventory_movements
  for insert with check (public.is_admin());
