-- Card checkouts paid through Stripe. The storefront writes these with the
-- service role only. Anon and authenticated roles have no access.

create table if not exists public.stripe_checkouts (
  stripe_session_id text primary key,
  order_id text not null unique,
  status text not null default 'pending'
    check (status in ('pending', 'fulfilling', 'fulfilled')),
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null default 'NZD',
  customer_email text not null,
  payload jsonb not null,
  fulfilled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists stripe_checkouts_status_idx
  on public.stripe_checkouts (status);

alter table public.stripe_checkouts enable row level security;

revoke all on table public.stripe_checkouts from public, anon, authenticated;
grant select, insert, update on table public.stripe_checkouts to service_role;
