alter table public.profiles
  add column if not exists birth_date date,
  add column if not exists newsletter_opt_in boolean not null default true,
  add column if not exists events_opt_in boolean not null default false;
