begin;
alter function public.admin_overview(integer) rename to admin_activity_overview;
create function public.admin_overview(p_days integer default 30) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare activity jsonb; total bigint; users bigint;
begin
  if not public.is_site_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
  activity := public.admin_activity_overview(p_days);
  select count(*),count(distinct lower(btrim(email))) into total,users from public.waitlist;
  return activity || jsonb_build_object('unique_users',users,'total_requests',total,'repeat_requests',total-users);
end;
$$;
revoke all on function public.admin_overview(integer) from public,anon;
grant execute on function public.admin_overview(integer) to authenticated;
commit;
