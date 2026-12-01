create table if not exists public.ai_review_rate_limits (
  ip_hash text not null,
  window_start timestamptz not null,
  request_count integer not null default 0,
  primary key (ip_hash, window_start)
);

alter table public.ai_review_rate_limits enable row level security;

create or replace function public.consume_ai_review_quota(
  p_ip_hash text,
  p_limit integer default 10
)
returns table (allowed boolean, remaining integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
  v_window timestamptz := date_trunc('hour', now());
begin
  if p_ip_hash is null or length(p_ip_hash) <> 64 or p_limit < 1 or p_limit > 100 then
    raise exception 'Invalid rate limit parameters';
  end if;

  insert into public.ai_review_rate_limits as limits (ip_hash, window_start, request_count)
  values (p_ip_hash, v_window, 1)
  on conflict (ip_hash, window_start)
  do update set request_count = limits.request_count + 1
  returning request_count into v_count;

  delete from public.ai_review_rate_limits
  where window_start < now() - interval '2 days';

  return query select v_count <= p_limit, greatest(0, p_limit - v_count);
end;
$$;

revoke all on table public.ai_review_rate_limits from public, anon, authenticated;
revoke all on function public.consume_ai_review_quota(text, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_review_quota(text, integer) to service_role;
