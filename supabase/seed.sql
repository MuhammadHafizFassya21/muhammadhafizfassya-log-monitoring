-- DEV SEED ONLY — do not run against production (PRD §7.7: seed separate from migrations).
-- A demo campaign so /visit/<id> and the dashboard have something to show locally.

insert into public.campaigns (id, name, description, status)
values (
  '00000000-0000-0000-0000-000000000001',
  'Demo Awareness Test',
  'Local development demo campaign.',
  'active'
)
on conflict (id) do nothing;

-- Admin profiles are NOT seeded here: a row needs a real auth.users id.
-- After creating an admin auth user, link it (see supabase/README.md):
--   insert into public.admin_profiles (id, email, role)
--   values ('<auth-user-uuid>', '<email>', 'owner');
