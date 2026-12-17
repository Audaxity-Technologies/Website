begin;
alter table public.site_events add column if not exists visitor_id uuid;
create or replace function public.record_site_visit_event(
  p_session_id uuid, p_visitor_id uuid, p_event_name text, p_path text,
  p_action text default '', p_referrer text default '', p_device text default 'desktop'
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_visitor_id is null or p_session_id is null or p_event_name is null or p_path is null or p_device is null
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
  insert into public.site_events(session_id,visitor_id,event_name,path,action,referrer,device)
  values(p_session_id,p_visitor_id,p_event_name,p_path,p_action,p_referrer,p_device);
end;
$$;
revoke all on function public.record_site_visit_event(uuid,uuid,text,text,text,text,text) from public;
grant execute on function public.record_site_visit_event(uuid,uuid,text,text,text,text,text) to anon, authenticated;


create or replace function public.admin_overview(p_days integer default 30) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare activity jsonb; total bigint; users bigint; visitors bigint;
begin
 if not public.is_site_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
 activity := public.admin_activity_overview(p_days);
 select count(*),count(distinct lower(btrim(email))) into total,users from public.waitlist;
 select count(distinct coalesce(visitor_id,session_id)) into visitors from public.site_events
 where event_name='page_view' and created_at >= date_trunc('day',now() at time zone 'UTC') at time zone 'UTC' - (p_days-1)*interval '1 day';
 return activity || jsonb_build_object('unique_users',users,'total_requests',total,'repeat_requests',total-users,'unique_visitors',visitors);
end; $$;
revoke all on function public.admin_overview(integer) from public,anon;
grant execute on function public.admin_overview(integer) to authenticated;
commit;
