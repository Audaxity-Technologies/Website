-- Run as the project's postgres role in Supabase SQL Editor.
-- All test writes are rolled back, including when an assertion fails.
begin;

set local role anon;

insert into public.waitlist (name, email, interest, message) values
  ('Temporary setup verification', 'setup-20261208@example.invalid',
   'Minutes demo', 'Transaction-only verification'),
  ('Temporary setup verification', 'setup-20261208@example.invalid',
   'AI Wearable waitlist', 'Transaction-only verification');

do $$
declare changed integer;
begin
  begin
    insert into public.waitlist (name, email, interest) values
      ('Temporary duplicate', ' SETUP-20261208@example.invalid ', 'minutes demo');
    raise exception 'FAIL: duplicate signup was accepted';
  exception when unique_violation then null;
  end;

  if exists (select 1 from public.waitlist) then
    raise exception 'FAIL: anonymous reads exposed data';
  end if;

  begin
    update public.waitlist set message = 'Should not change'
      where email = 'setup-20261208@example.invalid';
    get diagnostics changed = row_count;
    if changed <> 0 then raise exception 'FAIL: anonymous update allowed'; end if;
  exception when insufficient_privilege then null;
  end;

  begin
    delete from public.waitlist where email = 'setup-20261208@example.invalid';
    get diagnostics changed = row_count;
    if changed <> 0 then raise exception 'FAIL: anonymous delete allowed'; end if;
  exception when insufficient_privilege then null;
  end;
end $$;

reset role;

do $$
begin
  if (select count(*) from public.waitlist
      where email = 'setup-20261208@example.invalid') <> 2 then
    raise exception 'FAIL: both products were not saved';
  end if;
  if (select count(*) from public.minutes_enquiries
      where email = 'setup-20261208@example.invalid') <> 1 then
    raise exception 'FAIL: Minutes routing';
  end if;
  if (select count(*) from public.wearable_waitlist
      where email = 'setup-20261208@example.invalid') <> 1 then
    raise exception 'FAIL: wearable routing';
  end if;
  if has_table_privilege('anon', 'public.minutes_enquiries', 'SELECT')
     or has_table_privilege('anon', 'public.wearable_waitlist', 'SELECT') then
    raise exception 'FAIL: dashboard views exposed';
  end if;
end $$;

rollback;
