-- Schedule the retention job. pg_cron runs in the Postgres database.
create extension if not exists pg_cron;
-- Named job: re-running replaces it (no duplicates). Daily at 03:00 UTC.
select cron.schedule('cybertrace-purge-pii', '0 3 * * *', $$select private.purge_old_pii();$$);
