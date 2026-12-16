begin;

-- Membership is managed by the project owner, never through the public API.
create table if not exists public.site_admins (
  email text primary key check (email = lower(btrim(email))),
  created_at timestamptz not null default now()
);
alter table public.site_admins enable row level security;
revoke all on public.site_admins from public, anon, authenticated;

create or replace function public.is_site_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u join public.site_admins a on a.email = lower(u.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null
  );
$$;
revoke all on function public.is_site_admin() from public, anon;
grant execute on function public.is_site_admin() to authenticated;

alter table public.waitlist
  add column if not exists status text not null default 'new'
    check (status in ('new', 'in_progress', 'replied', 'archived')),
  add column if not exists admin_notes text not null default ''
    check (length(admin_notes) <= 4000);

-- Public forms cannot set workflow fields or change existing responses.
revoke insert, update, delete on public.waitlist from anon, authenticated;
grant insert (name, email, interest, message) on public.waitlist to anon, authenticated;
grant select on public.waitlist to authenticated;
grant update (status, admin_notes) on public.waitlist to authenticated;
drop policy if exists "Admin read responses" on public.waitlist;
create policy "Admin read responses" on public.waitlist for select to authenticated
  using ((select public.is_site_admin()));
drop policy if exists "Admin manage responses" on public.waitlist;
create policy "Admin manage responses" on public.waitlist for update to authenticated
  using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
drop policy if exists "Signed in form submission" on public.waitlist;
create policy "Signed in form submission" on public.waitlist for insert to authenticated
  with check (status = 'new' and admin_notes = '');

create table if not exists public.site_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session_id uuid not null,
  event_name text not null check (event_name in ('page_view','cta_click','form_submit','form_error')),
  path text not null,
  action text not null default '',
  referrer text not null default '',
  device text not null check (device in ('desktop','tablet','mobile'))
);
create index if not exists site_events_created_idx on public.site_events (created_at);
create index if not exists site_events_session_idx on public.site_events (session_id, created_at);
alter table public.site_events enable row level security;
revoke all on public.site_events from public, anon, authenticated;
grant select on public.site_events to authenticated;
drop policy if exists "Admin read activity" on public.site_events;
create policy "Admin read activity" on public.site_events for select to authenticated
  using ((select public.is_site_admin()));

-- A deliberately narrow, write-only endpoint. No free-form payloads or form contents.
create or replace function public.record_site_event(
  p_session_id uuid, p_event_name text, p_path text,
  p_action text default '', p_referrer text default '', p_device text default 'desktop'
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_session_id is null or p_event_name is null or p_path is null or p_device is null
    or p_event_name not in ('page_view','cta_click','form_submit','form_error')
    or p_path not in ('/','/minutes','/products','/products/ai-wearable','/platform','/about','/vision','/trust','/contact','/privacy','/terms','/changelog')
    or p_device not in ('desktop','tablet','mobile')
    or p_action is null or p_action not in ('','minutes','wearable','contact','other','duplicate','save_failed','connection_failed',
      'open_minutes','open_wearable','open_contact','open_products','open_trust','external_link','email','phone')
    or p_referrer is null or length(p_referrer) > 253
    or (p_referrer <> '' and p_referrer !~ '^[a-zA-Z0-9.-]+$') then
    raise exception 'Invalid activity event' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_session_id::text, 0));
  if (select count(*) from public.site_events where session_id = p_session_id and created_at > now() - interval '1 minute') >= 40 then
    return;
  end if;
  insert into public.site_events(session_id,event_name,path,action,referrer,device)
  values(p_session_id,p_event_name,p_path,p_action,p_referrer,p_device);
end;
$$;
revoke all on function public.record_site_event(uuid,text,text,text,text,text) from public;
grant execute on function public.record_site_event(uuid,text,text,text,text,text) to anon, authenticated;

create or replace function public.admin_responses(
  p_search text default '', p_product text default 'all', p_status text default 'all',
  p_offset integer default 0, p_limit integer default 25
) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  if not public.is_site_admin() then raise exception 'Admin access required' using errcode = '42501'; end if;
  if length(p_search) > 200 or p_product not in ('all','minutes','wearable','other')
    or p_status not in ('all','new','in_progress','replied','archived')
    or p_offset < 0 or p_limit < 1 or p_limit > 500 then
    raise exception 'Invalid filters' using errcode = '22023';
  end if;
  with filtered as (
    select * from public.waitlist w
    where (p_status = 'all' or w.status = p_status)
      and (p_product = 'all'
        or (p_product = 'minutes' and w.interest ilike '%minutes%')
        or (p_product = 'wearable' and w.interest ilike '%wearable%')
        or (p_product = 'other' and w.interest not ilike '%minutes%' and w.interest not ilike '%wearable%'))
      and (p_search = '' or strpos(lower(concat_ws(' ',w.name,w.email,w.interest,w.message)),lower(p_search)) > 0)
  ) select jsonb_build_object('total',(select count(*) from filtered),'rows',coalesce((
    select jsonb_agg(to_jsonb(t) order by t.created_at desc nulls last,t.id)
    from (select * from filtered order by created_at desc nulls last,id offset p_offset limit p_limit) t
  ),'[]'::jsonb)) into result;
  return result;
end;
$$;
revoke all on function public.admin_responses(text,text,text,integer,integer) from public, anon;
grant execute on function public.admin_responses(text,text,text,integer,integer) to authenticated;

create or replace function public.admin_overview(p_days integer default 30)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  if not public.is_site_admin() then raise exception 'Admin access required' using errcode = '42501'; end if;
  if p_days not in (7,30,90) then raise exception 'Invalid date range'; end if;
  with events as (
    select * from public.site_events where created_at >= date_trunc('day',now() at time zone 'UTC') at time zone 'UTC' - (p_days - 1) * interval '1 day'
  ), days as (
    select generate_series((now() at time zone 'UTC')::date - (p_days - 1),(now() at time zone 'UTC')::date,interval '1 day')::date as day
  ) select jsonb_build_object(
    'views',(select count(*) from events where event_name='page_view'),
    'visits',(select count(distinct session_id) from events where event_name='page_view'),
    'submissions',(select count(*) from events where event_name='form_submit'),
    'form_errors',(select count(*) from events where event_name='form_error'),
    'total_responses',(select count(*) from public.waitlist),
    'new_responses',(select count(*) from public.waitlist where status='new'),
    'first_event',(select min(created_at) from public.site_events),
    'daily',(select coalesce(jsonb_agg(jsonb_build_object('day',d.day,'views',
      (select count(*) from events e where e.event_name='page_view' and (e.created_at at time zone 'UTC')::date=d.day)) order by d.day),'[]'::jsonb) from days d),
    'pages',(select coalesce(jsonb_agg(to_jsonb(t)),'[]'::jsonb) from (
      select path,count(*) as views,count(distinct session_id) as visits from events where event_name='page_view' group by path order by views desc,path limit 20) t),
    'referrers',(select coalesce(jsonb_agg(to_jsonb(t)),'[]'::jsonb) from (
      select coalesce(nullif(referrer,''),'Direct / unknown') as name,count(*) as count from (
        select distinct on (session_id) session_id,referrer from events where event_name='page_view' order by session_id,created_at,id
      ) first_pages group by referrer order by count desc limit 10) t),
    'devices',(select coalesce(jsonb_agg(to_jsonb(t)),'[]'::jsonb) from (
      select device as name,count(distinct session_id) as count from events where event_name='page_view' group by device order by count desc) t),
    'actions',(select coalesce(jsonb_agg(to_jsonb(t)),'[]'::jsonb) from (
      select event_name,action,count(*) as count from events where event_name <> 'page_view' group by event_name,action order by count desc limit 20) t),
    'recent',(select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at desc,t.id desc),'[]'::jsonb) from (
      select id,created_at,event_name,path,action,device from events order by created_at desc,id desc limit 40) t)
  ) into result;
  return result;
end;
$$;
revoke all on function public.admin_overview(integer) from public, anon;
grant execute on function public.admin_overview(integer) to authenticated;

commit;
