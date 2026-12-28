-- CYBERTRACE RLS (PRD §7.7, §9). Apply after 0001.
--
-- Model:
--   * Visitor writes happen server-side with the SERVICE ROLE key, which bypasses
--     RLS entirely. So no anon/authenticated INSERT policies are needed or wanted.
--   * Admins read visitor data through policies gated by public.is_admin().
--   * No public/direct access to any visitor data.

-- SECURITY DEFINER so the lookup bypasses admin_profiles RLS (no recursion).
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.admin_profiles
    where id = auth.uid() and role in ('admin', 'owner')
  );
$$;

alter table public.campaigns        enable row level security;
alter table public.visitor_sessions enable row level security;
alter table public.consent_records  enable row level security;
alter table public.location_records enable row level security;
alter table public.activity_logs    enable row level security;
alter table public.admin_profiles   enable row level security;

-- Admins manage campaigns (create/update/toggle).
create policy campaigns_admin_all on public.campaigns
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Admins read visitor data (writes stay server-side via service role).
create policy sessions_admin_read on public.visitor_sessions
  for select to authenticated using (public.is_admin());
create policy consent_admin_read on public.consent_records
  for select to authenticated using (public.is_admin());
create policy location_admin_read on public.location_records
  for select to authenticated using (public.is_admin());
create policy activity_admin_read on public.activity_logs
  for select to authenticated using (public.is_admin());

-- A user can read their own admin row (to resolve role); admins can read all.
create policy admin_profiles_self_read on public.admin_profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
