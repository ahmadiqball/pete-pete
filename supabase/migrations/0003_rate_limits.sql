-- Fixed-window rate limiting for receipt scanning (see shared/rateLimit.ts).
-- Serverless instances share no memory, so the counts live here.
-- Safe to run more than once.

create table if not exists public.rate_limits (
  key          text        not null,
  window_start timestamptz not null,
  count        integer     not null default 0,
  primary key (key, window_start)
);

-- no policies: only the server's service-role key can touch it
alter table public.rate_limits enable row level security;

-- p_rules: [{"key": text, "max": int, "seconds": int}, ...]
-- Returns null and counts the attempt, or returns {"key", "retryAfter"} for the
-- full limit with the longest wait and counts nothing.
create or replace function public.take_rate_limit(p_rules jsonb)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  hit jsonb;
begin
  -- one caller at a time, so two requests cannot both take the last slot
  perform pg_advisory_xact_lock(hashtext('take_rate_limit'));

  with rules as (
    select r.key, r.max, r.seconds,
           to_timestamp(floor(extract(epoch from now()) / r.seconds) * r.seconds) as window_start
    from jsonb_to_recordset(p_rules) as r(key text, max int, seconds int)
  )
  select jsonb_build_object(
           'key', rules.key,
           'retryAfter',
           ceil(extract(epoch from rules.window_start + make_interval(secs => rules.seconds) - now()))::int
         )
    into hit
    from rules
    join rate_limits l on l.key = rules.key and l.window_start = rules.window_start
   where l.count >= rules.max
   order by rules.window_start + make_interval(secs => rules.seconds) desc
   limit 1;

  if hit is not null then
    return hit;
  end if;

  insert into rate_limits as l (key, window_start, count)
  select r.key, to_timestamp(floor(extract(epoch from now()) / r.seconds) * r.seconds), 1
    from jsonb_to_recordset(p_rules) as r(key text, max int, seconds int)
  on conflict (key, window_start) do update set count = l.count + 1;

  delete from rate_limits where window_start < now() - interval '2 days';
  return null;
end;
$$;

revoke execute on function public.take_rate_limit(jsonb) from public, anon, authenticated;
grant execute on function public.take_rate_limit(jsonb) to service_role;
