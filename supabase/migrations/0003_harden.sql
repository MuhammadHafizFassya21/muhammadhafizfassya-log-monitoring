-- Hardening from Supabase security advisors. Apply after 0002.

-- 1) Pin search_path on the trigger function (advisor 0011).
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2) Attempt to take is_admin() off the public REST RPC surface (advisors 0028/0029).
--    NOTE: revoking EXECUTE also breaks the RLS policies that call it (policy
--    evaluation requires the invoking role to EXECUTE the function). This revoke is
--    therefore superseded by 0004, which moves is_admin() into a private schema.
revoke execute on function public.is_admin() from public, anon, authenticated;
