-- Move is_admin() out of the API-exposed `public` schema (advisors 0028/0029).
-- RLS policies DO require the invoking role to EXECUTE the function, so revoking
-- alone (0003) broke admin reads. The correct fix: a private, non-exposed schema
-- that `authenticated` can execute but PostgREST does not publish as an RPC.

create schema if not exists private;

create or replace function private.is_admin()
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

grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

-- Repoint every policy to private.is_admin() (ALTER, not DROP — no data touched).
alter policy campaigns_admin_all on public.campaigns
  using (private.is_admin()) with check (private.is_admin());
alter policy sessions_admin_read on public.visitor_sessions using (private.is_admin());
alter policy consent_admin_read on public.consent_records using (private.is_admin());
alter policy location_admin_read on public.location_records using (private.is_admin());
alter policy activity_admin_read on public.activity_logs using (private.is_admin());
alter policy admin_profiles_self_read on public.admin_profiles
  using (id = auth.uid() or private.is_admin());

-- Remove the now-unused exposed function.
drop function public.is_admin();
