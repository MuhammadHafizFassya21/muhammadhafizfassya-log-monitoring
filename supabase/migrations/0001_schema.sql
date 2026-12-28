-- CYBERTRACE schema (PRD §7). Apply order: 0001 then 0002.
-- gen_random_uuid() is built in on Postgres 13+ (Supabase).

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 7.1 campaigns
create table if not exists public.campaigns (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  status      text not null default 'active' check (status in ('active', 'inactive')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger campaigns_set_updated_at
  before update on public.campaigns
  for each row execute function public.set_updated_at();

-- 7.2 visitor_sessions
create table if not exists public.visitor_sessions (
  id               uuid primary key default gen_random_uuid(),
  campaign_id      uuid not null references public.campaigns(id) on delete cascade,
  visitor_token    text not null unique,
  user_agent       text,
  device_type      text check (device_type in ('desktop', 'tablet', 'mobile')),
  browser          text,
  operating_system text,
  screen_width     integer,
  screen_height    integer,
  timezone         text,
  language         text,
  ip_address       inet,            -- retention-limited; purge per policy
  country          text,
  region           text,
  city             text,
  isp              text,
  created_at       timestamptz not null default now()
);

create index if not exists idx_sessions_campaign on public.visitor_sessions(campaign_id);
create index if not exists idx_sessions_created on public.visitor_sessions(created_at);

-- 7.3 consent_records
create table if not exists public.consent_records (
  id             uuid primary key default gen_random_uuid(),
  session_id     uuid not null references public.visitor_sessions(id) on delete cascade,
  consent_type   text not null check (consent_type in ('analytics', 'gps', 'camera_test')),
  consent_status text not null check (consent_status in ('accepted', 'declined')),
  notice_version text,
  created_at     timestamptz not null default now()
);

create index if not exists idx_consent_session on public.consent_records(session_id);

-- 7.4 location_records (stored only after permission + explicit send; validated in API too)
create table if not exists public.location_records (
  id         uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.visitor_sessions(id) on delete cascade,
  latitude   double precision not null check (latitude  between -90  and 90),
  longitude  double precision not null check (longitude between -180 and 180),
  accuracy   double precision check (accuracy > 0),
  source     text not null default 'browser_geolocation',
  created_at timestamptz not null default now()
);

create index if not exists idx_location_session on public.location_records(session_id);

-- 7.5 activity_logs
create table if not exists public.activity_logs (
  id         uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.visitor_sessions(id) on delete cascade,
  event_type text not null,
  metadata   jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_session on public.activity_logs(session_id);
create index if not exists idx_activity_type on public.activity_logs(event_type);
create index if not exists idx_activity_created on public.activity_logs(created_at);

-- 7.6 admin_profiles (id = Supabase Auth user uid)
create table if not exists public.admin_profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  role       text not null default 'admin' check (role in ('admin', 'owner')),
  created_at timestamptz not null default now()
);
