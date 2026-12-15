-- AmieGuide : rappels et notifications. À coller dans Supabase > SQL Editor > Run (une seule fois).

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null,
  tz text not null default 'UTC',
  repeat text not null default 'once' check (repeat in ('once', 'daily', 'weekdays', 'weekly')),
  local_time text not null,
  local_date text,
  next_run timestamptz not null,
  active boolean not null default true,
  last_sent timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists reminders_due_idx on public.reminders (active, next_run);
create index if not exists reminders_user_idx on public.reminders (user_id);

alter table public.push_subscriptions enable row level security;
alter table public.reminders enable row level security;

grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
