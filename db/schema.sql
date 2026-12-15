-- AmieGuide : tables, à coller dans Supabase > SQL Editor > Run (une seule fois)

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'usd',
  stripe_product_id text,
  stripe_price_id text,
  active boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.app_settings (
  key text primary key,
  value text not null
);
insert into public.app_settings (key, value) values ('free_questions', '4')
  on conflict (key) do nothing;

create table if not exists public.usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  free_used integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan_id uuid references public.plans(id) on delete set null,
  plan_name text,
  status text not null default 'inactive',
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists subscriptions_customer_idx on public.subscriptions (stripe_customer_id);
create index if not exists subscriptions_sub_idx on public.subscriptions (stripe_subscription_id);

-- Sécurité : personne ne lit ces tables depuis le navigateur. Seul le serveur (clé service) y accède.
alter table public.plans enable row level security;
alter table public.app_settings enable row level security;
alter table public.usage enable row level security;
alter table public.subscriptions enable row level security;

-- Consomme une question gratuite, de façon atomique. Retourne le nouveau total, ou -1 si la limite est atteinte.
create or replace function public.consume_free(p_user uuid, p_limit integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare n integer;
begin
  update public.usage set free_used = free_used + 1
   where user_id = p_user and free_used < p_limit
   returning free_used into n;
  if n is null then return -1; end if;
  return n;
end;
$$;
revoke execute on function public.consume_free(uuid, integer) from public, anon, authenticated;

-- Rend une question gratuite si le service IA a échoué.
create or replace function public.refund_free(p_user uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.usage set free_used = greatest(free_used - 1, 0) where user_id = p_user;
$$;
revoke execute on function public.refund_free(uuid) from public, anon, authenticated;

-- Droits du serveur (clé secrète) : nécessaires sur les nouveaux projets Supabase.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
