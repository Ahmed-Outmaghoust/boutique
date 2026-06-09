alter table public.orders
  drop constraint if exists orders_status_check,
  drop constraint if exists orders_email_status_check;

alter table public.orders
  add column if not exists payment_status text not null default 'unpaid',
  add column if not exists delivery_status text not null default 'pending',
  add column if not exists stock_decremented_at timestamptz,
  add column if not exists stock_restored_at timestamptz;

update public.orders
set delivery_status = case
  when status = 'confirmed' then 'preparing'
  when status = 'cancelled' then 'pending'
  else 'pending'
end
where delivery_status is null or delivery_status = '';

update public.orders
set payment_status = 'unpaid'
where payment_status is null or payment_status = '';

alter table public.orders
  add constraint orders_status_check check (
    status in (
      'pending',
      'confirmed',
      'preparing',
      'shipped',
      'delivered',
      'cancelled',
      'failed_delivery',
      'returned'
    )
  ),
  add constraint orders_payment_status_check check (
    payment_status in ('unpaid', 'paid', 'refunded')
  ),
  add constraint orders_delivery_status_check check (
    delivery_status in (
      'pending',
      'preparing',
      'shipped',
      'delivered',
      'failed_delivery',
      'returned'
    )
  ),
  add constraint orders_email_status_check check (
    email_status in ('pending', 'sent', 'failed', 'not_configured')
  );
