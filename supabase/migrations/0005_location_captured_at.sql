-- GPS capture time reported by the client (PRD 5.4: "timestamp pengambilan").
-- created_at remains the server receipt time. Additive, nullable — no data touched.
alter table public.location_records
  add column if not exists captured_at timestamptz;
