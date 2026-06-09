alter table public.products
  add column if not exists short_description text,
  add column if not exists long_description text,
  add column if not exists brand text,
  add column if not exists audience text,
  add column if not exists compare_at_price numeric(12, 2) check (compare_at_price is null or compare_at_price >= 0),
  add column if not exists tags text[] not null default '{}',
  add column if not exists meta_title text,
  add column if not exists meta_description text;

update public.products
set
  short_description = coalesce(short_description, description),
  long_description = coalesce(long_description, details)
where short_description is null or long_description is null;

alter table public.product_images
  add column if not exists alt_text text,
  add column if not exists position integer not null default 0,
  add column if not exists is_main boolean not null default false;

update public.product_images
set
  alt_text = coalesce(alt_text, alt),
  position = coalesce(nullif(position, 0), sort_order)
where alt_text is null or position = 0;

with ranked as (
  select id, row_number() over (partition by product_id order by is_main desc, position asc, sort_order asc, created_at asc) as rn
  from public.product_images
)
update public.product_images
set is_main = ranked.rn = 1
from ranked
where public.product_images.id = ranked.id;

alter table public.inventory_movements
  add column if not exists movement_type text;

update public.inventory_movements
set movement_type = coalesce(movement_type, reason, 'manual_adjustment');

alter table public.inventory_movements
  alter column movement_type set not null,
  drop constraint if exists inventory_movements_movement_type_check,
  add constraint inventory_movements_movement_type_check check (
    movement_type in (
      'order_confirmed',
      'manual_adjustment',
      'order_cancelled',
      'return_received'
    )
  );

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_user_id uuid references auth.users(id) on delete set null,
  target_type text,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.email_logs (
  id uuid primary key default gen_random_uuid(),
  recipient text not null,
  email_type text not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'not_configured', 'skipped')),
  provider text not null default 'resend',
  provider_message_id text,
  error_message text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.admin_audit_logs enable row level security;
alter table public.email_logs enable row level security;

drop policy if exists "admin audit logs admin read" on public.admin_audit_logs;
drop policy if exists "admin audit logs admin insert" on public.admin_audit_logs;
drop policy if exists "email logs admin read" on public.email_logs;
drop policy if exists "email logs admin insert" on public.email_logs;

create policy "admin audit logs admin read" on public.admin_audit_logs
  for select using (public.is_admin());

create policy "admin audit logs admin insert" on public.admin_audit_logs
  for insert with check (public.is_admin());

create policy "email logs admin read" on public.email_logs
  for select using (public.is_admin());

create policy "email logs admin insert" on public.email_logs
  for insert with check (public.is_admin());

create index if not exists admin_audit_logs_actor_created_idx
  on public.admin_audit_logs(actor_user_id, created_at desc);

create index if not exists email_logs_type_created_idx
  on public.email_logs(email_type, created_at desc);
