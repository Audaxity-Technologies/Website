-- Existing website forms share public.waitlist. A person may enquire about
-- Minutes and join wearable updates using the same email address.
begin;

create unique index if not exists waitlist_email_interest_key
  on public.waitlist (lower(btrim(email)), lower(btrim(interest)));

alter table public.waitlist
  drop constraint if exists waitlist_email_key;

-- Dashboard views keep the two products easy to review. They run with the
-- caller's permissions and have no public API grants.
create or replace view public.minutes_enquiries
  with (security_invoker = true) as
  select id, name, email, interest, message, created_at
  from public.waitlist
  where interest ilike '%minutes%';

create or replace view public.wearable_waitlist
  with (security_invoker = true) as
  select id, name, email, interest, message, created_at
  from public.waitlist
  where interest ilike '%wearable%';

revoke all on public.minutes_enquiries from public, anon, authenticated;
revoke all on public.wearable_waitlist from public, anon, authenticated;
grant select on public.minutes_enquiries, public.wearable_waitlist to service_role;

comment on view public.minutes_enquiries is
  'Minutes demo and institution enquiries. Review in the Supabase dashboard.';
comment on view public.wearable_waitlist is
  'AI wearable update signups and enquiries. Review in the Supabase dashboard.';

commit;
