-- Perf (advisor auth_rls_initplan): evaluate auth.uid() once, not per row.
alter policy admin_profiles_self_read on public.admin_profiles
  using ((id = (select auth.uid())) or private.is_admin());

-- Data retention (Phase 8): anonymize raw visitor IPs after 30 days.
-- The geo estimate (country/region/city) is kept for aggregates; only the
-- identifying raw IP is dropped. Precise GPS is kept for admin review by design;
-- add a location_records purge here if a shorter GPS retention is wanted.
create or replace function private.purge_old_pii()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.visitor_sessions
     set ip_address = null
   where ip_address is not null
     and created_at < now() - interval '30 days';
$$;
revoke all on function private.purge_old_pii() from public;
