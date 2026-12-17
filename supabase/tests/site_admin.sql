-- Run as postgres. All fixtures and membership changes are rolled back.
begin;
insert into auth.users(id,email,email_confirmed_at) values
  ('00000000-0000-4000-8000-000000000161','admin-test@example.invalid',now()),
  ('00000000-0000-4000-8000-000000000162','ordinary-test@example.invalid',now()),
  ('00000000-0000-4000-8000-000000000163','unverified-test@example.invalid',null);
insert into public.site_admins(email) values ('admin-test@example.invalid'),('unverified-test@example.invalid');

set local role anon;
insert into public.waitlist(name,email,interest,message) values ('Admin SQL test','admin-test-20261216@example.invalid','Minutes demo','Test only');
do $$ begin
  if exists(select 1 from public.waitlist) then raise exception 'Anonymous response read'; end if;
  begin
    insert into public.waitlist(name,email,interest,status) values ('Bad','bad@example.invalid','Test','replied');
    raise exception 'Public workflow fields writable';
  exception when insufficient_privilege then null; end;
  begin perform public.admin_overview(7); raise exception 'Anonymous overview allowed';
  exception when insufficient_privilege then null; end;
  begin perform 1 from public.site_admins; raise exception 'Membership readable';
  exception when insufficient_privilege then null; end;
  begin perform 1 from public.site_events; raise exception 'Anonymous activity readable';
  exception when insufficient_privilege then null; end;
end $$;
select public.record_site_event('00000000-0000-4000-8000-000000000161','page_view','/minutes','','example.com','mobile');
do $$ begin
  begin
    perform public.record_site_event('00000000-0000-4000-8000-000000000161','page_view','/admin');
    raise exception 'Admin traffic accepted';
  exception when invalid_parameter_value then null; end;
  begin
    perform public.record_site_event('00000000-0000-4000-8000-000000000161','form_submit','/minutes','someone@example.com');
    raise exception 'Free-form activity payload accepted';
  exception when invalid_parameter_value then null; end;
  begin
    perform public.record_site_event('00000000-0000-4000-8000-000000000161','page_view','/minutes','','https://example.com/private?email=someone@example.com');
    raise exception 'Full referrer URL accepted';
  exception when invalid_parameter_value then null; end;
end $$;

do $$ begin
  for i in 1..50 loop
    perform public.record_site_event('00000000-0000-4000-8000-000000000164','page_view','/');
  end loop;
end $$;

reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000162","role":"authenticated"}',true);
do $$ begin
  if public.is_site_admin() then raise exception 'Ordinary user is admin'; end if;
  if exists(select 1 from public.waitlist) then raise exception 'Ordinary response read'; end if;
  if exists(select 1 from public.site_events) then raise exception 'Ordinary activity read'; end if;
  begin perform public.admin_responses(); raise exception 'Ordinary inbox allowed';
  exception when insufficient_privilege then null; end;
  begin perform public.admin_overview(7); raise exception 'Ordinary overview allowed';
  exception when insufficient_privilege then null; end;
  begin insert into public.site_admins(email) values ('ordinary-test@example.invalid'); raise exception 'Self promotion allowed';
  exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000163","role":"authenticated"}',true);
do $$ begin if public.is_site_admin() then raise exception 'Unverified user allowed'; end if; end $$;

select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000161","role":"authenticated"}',true);
do $$ declare result jsonb; begin
  if not public.is_site_admin() then raise exception 'Admin rejected'; end if;
  if not exists(select 1 from public.waitlist where email='admin-test-20261216@example.invalid') then raise exception 'Admin cannot read'; end if;
  update public.waitlist set status='in_progress',admin_notes='Follow up tomorrow' where email='admin-test-20261216@example.invalid';
  if not found then raise exception 'Admin cannot update'; end if;
  begin update public.waitlist set email='rewritten@example.invalid'; raise exception 'Admin can rewrite visitor fields';
  exception when insufficient_privilege then null; end;
  begin delete from public.waitlist where email='admin-test-20261216@example.invalid'; raise exception 'Admin can delete';
  exception when insufficient_privilege then null; end;
  result := public.admin_responses('admin-test-20261216@example.invalid','minutes','in_progress',0,25);
  if (result->>'total')::integer <> 1 or jsonb_array_length(result->'rows') <> 1 then raise exception 'Inbox filtering failed'; end if;
  result := public.admin_responses(''' ) or true --','all','all',0,25);
  if (result->>'total')::integer <> 0 then raise exception 'Search not treated literally'; end if;
  result := public.admin_overview(7);
  if jsonb_array_length(result->'daily') <> 7 then raise exception 'Invalid daily series'; end if;
  perform public.record_site_visit_event('00000000-0000-4000-8000-000000000171','00000000-0000-4000-8000-000000000170','page_view','/');
  perform public.record_site_visit_event('00000000-0000-4000-8000-000000000172','00000000-0000-4000-8000-000000000170','page_view','/minutes');
  if (public.admin_overview(7)->>'unique_visitors')::integer <> (result->>'unique_visitors')::integer + 1 then raise exception 'Returning visitor counted twice'; end if;
  if (public.admin_overview(7)->>'views')::integer <> (result->>'views')::integer + 2 then raise exception 'Repeat visitor page requests missing'; end if;
  if not exists(select 1 from public.site_events where session_id='00000000-0000-4000-8000-000000000161') then raise exception 'Activity not saved'; end if;
  if (select count(*) from public.site_events where session_id='00000000-0000-4000-8000-000000000164') <> 40 then raise exception 'Event rate bound failed'; end if;
end $$;
reset role;
rollback;
select 'PASS: private reads, approved verified access, workflow permissions, inbox filters and analytics validation' as result;
