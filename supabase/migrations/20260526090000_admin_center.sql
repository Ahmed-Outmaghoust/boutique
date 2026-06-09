create table if not exists public.admin_tasks (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references auth.users(id) on delete set null,
  admin_email text not null,
  title text not null,
  description text,
  created_by uuid references auth.users(id) on delete set null,
  email_status text not null default 'pending' check (email_status in ('pending', 'sent', 'failed', 'not_configured')),
  created_at timestamptz not null default now()
);

alter table public.admin_tasks enable row level security;

drop policy if exists "admin tasks admin read" on public.admin_tasks;
drop policy if exists "admin tasks admin insert" on public.admin_tasks;

create policy "admin tasks admin read" on public.admin_tasks
  for select using (public.is_admin());

create policy "admin tasks admin insert" on public.admin_tasks
  for insert with check (public.is_admin());
