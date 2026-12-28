# CYBERTRACE — Supabase setup

## 1. Environment variables

Copy `.env.example` to `.env.local` and fill from your Supabase project
(Project Settings → API):

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon/publishable key>
SUPABASE_SERVICE_ROLE_KEY=<service role key>   # server only — used by visitor-write APIs (Phase 4)
IP_GEOLOCATION_API_KEY=<provider key>          # Phase 5
```

`.env.local` is gitignored. Never commit real keys.

## 2. Apply migrations (in order)

Run the SQL in the Supabase SQL editor, or via the Supabase MCP / CLI:

1. `migrations/0001_schema.sql` — tables, FKs, indexes, constraints
2. `migrations/0002_rls.sql`    — `is_admin()` + Row Level Security policies
3. `migrations/0003_harden.sql` — search_path + is_admin EXECUTE (superseded by 0004)
4. `migrations/0004_is_admin_private.sql` — move `is_admin()` to a private schema
5. `migrations/0005_location_captured_at.sql` — client GPS capture time

(Optional, dev only) `seed.sql` — a demo campaign.

## IP intelligence (optional)

`IP_GEOLOCATION_API_KEY` enables server-side IP enrichment (country/region/city/ISP),
labelled an IP-based ESTIMATE — never GPS. Implemented for **ipinfo.io** (get a token
at ipinfo.io). Without the key, sessions are still created; IP fields stay empty.
Private/loopback IPs are never looked up.

## 3. Create an admin

1. Supabase → Authentication → Users → **Add user** (email + password).
2. Copy that user's UUID, then run:

```sql
insert into public.admin_profiles (id, email, role)
values ('<auth-user-uuid>', '<email>', 'owner');
```

Sign in at `/admin/login`. Users without an `admin_profiles` row are blocked
by both the server guard and RLS.

## Access model (summary)

- Visitor writes go through server APIs using the **service role key** (bypasses RLS).
- Admins **read** visitor data via RLS policies gated by `is_admin()`.
- No anon/public access to any visitor table.
