# Website enquiries

Both product forms use the existing **Audaxity_website** Supabase project:
`djguesbyxridjwtatbvm`.

| Website form     | Saved interest                  | Dashboard view                                                    |
| ---------------- | ------------------------------- | ----------------------------------------------------------------- |
| Minutes demo     | `Minutes demo`                  | `public.minutes_enquiries`                                        |
| Wearable updates | `AI Wearable waitlist`          | `public.wearable_waitlist`                                        |
| Contact          | Visitor's selected enquiry type | `public.waitlist` (also included in a product view when relevant) |

Open the project's **Table Editor** to review submissions. The product views
filter the original table; they do not duplicate the data. The same email can
submit to both products. Repeating the same email and interest is prevented,
ignoring case and surrounding spaces.

- [Minutes enquiries](https://supabase.com/dashboard/project/djguesbyxridjwtatbvm/editor/25750?schema=public)
- [Wearable updates](https://supabase.com/dashboard/project/djguesbyxridjwtatbvm/editor/25754?schema=public)

The existing table has row level security enabled. Anonymous visitors can
insert submissions but cannot read, change or delete them. The two dashboard
views use `security_invoker` and have no grants for public API roles.

## Configuration

Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` using the project's public client credentials. The
local `.env` is already configured and is ignored by Git. Never put a service
role key in a `VITE_` variable.

For hosting, configure these same two build environment variables in the
deployment provider and rebuild; Vite embeds them when building the client.

## Database change

`migrations/202612080001_product_enquiries.sql` updates the existing `waitlist`
table's email-only uniqueness to email plus interest and creates the two
dashboard views. It preserves existing records and row level policies. The
migration expects the existing `public.waitlist` table with `id`, `name`,
`email`, `interest`, `message` and `created_at` columns.

`tests/product_enquiries.sql` verifies both anonymous insert paths, duplicate
prevention, private reads, blocked updates/deletes and product view routing.
Run the whole script as `postgres` in SQL Editor. It rolls back all test writes.
The migration and verification were applied successfully on 2026-12-08; the
seven existing records were preserved and no test signups were retained.

## Private website admin

`/admin` provides an overview of traffic, a searchable response inbox, workflow
status and internal notes, CSV export, and page activity. It uses Supabase
passwordless email sign-in. The page is excluded from indexing and tracking.
Response data is loaded only after authentication and database authorization;
it is never included in server-rendered HTML.

Apply `migrations/202612160001_site_admin.sql` after the product enquiry
migration. It preserves responses and adds workflow fields, a private admin
allowlist, activity storage, and guarded dashboard functions. This migration
was applied to the website project on 16 December 2026. The owner-approved,
verified account was subsequently added directly to the live allowlist.
Public form inserts remain enabled; public reads are blocked.

The project owner grants access in SQL Editor using the intended admin email:

```sql
insert into public.site_admins(email)
values (lower('approved-owner@example.com'))
on conflict (email) do nothing;
```

Only an authenticated user whose **current, confirmed** email matches this
table is authorized. User-editable profile metadata cannot grant access. The
allowlist itself has no anonymous or authenticated API privileges. To revoke
access, the project owner removes the corresponding membership in SQL Editor.
Do not put actual admin email addresses or service-role keys in frontend code.

In Supabase **Authentication → URL Configuration**, set the production Site
URL and allow these exact redirect URLs for environments you use:

- `https://www.audaxity.in/admin`
- `https://audaxity.in/admin` if the apex domain serves the app
- `http://127.0.0.1:4173/admin` for the local production preview
- `http://localhost:5173/admin` for local development

The live project has these four exact redirect URLs configured, with
`https://www.audaxity.in/admin` as the default Site URL. No wildcard is enabled.

Add a deployment's exact preview URL only if you intend to sign in there. Avoid
broad redirect wildcards. Confirm email authentication is enabled. Supabase's
default mail service restricts recipients and rate limits mail; configure your
own SMTP provider for reliable delivery outside project team addresses. See
[Supabase passwordless email documentation](https://supabase.com/docs/guides/auth/auth-email-passwordless).
No extra Vercel secrets are needed beyond the existing two public client env
variables. Never disable row level security to troubleshoot login.

### What the activity numbers mean

Tracking starts after this version is deployed; earlier form responses still
appear in the all-time inbox. Activity records contain a random tab-session ID,
server timestamp, known public page path, referring hostname, broad device
category, and an allowlisted event/action. They contain no form text, emails,
full referrer URLs, query strings or raw IP addresses. Do Not Track browsers,
admin pages and localhost are excluded. Browser privacy tools and blocked
network requests can reduce measured activity.

A visit means a **browser tab session**, not a unique person. Events measure
page views, selected links, successful form submissions and form issues;
they are not hosting request logs, uptime monitoring or complete attribution.
Referrers use the first recorded page in the chosen period. The chart uses UTC
calendar days including today; record timestamps use the admin device timezone.
Refresh fetches current data; there is no claim of continuous live streaming.

`202612160003_site_visitors.sql` adds distinct browser visitors separately from
form submitters. A random local-storage identifier lasts up to 90 days and is
shared across tab sessions on the same origin. No fingerprinting is used.
Cleared storage, another device/browser or another origin counts separately.
Older events without a visitor identifier count by session; historic unique
people cannot be reconstructed. The dashboard's total page requests count
page views, including reloads and repeat visitors, rather than assets or all
server HTTP requests. These traffic cards follow the selected date range;
form counts are explicitly labelled all time.

The activity endpoint validates paths, actions and lengths and limits each
session to 40 events per minute. Anonymous analytics can still be spoofed with
invented session IDs; use hosting controls for broader abuse protection. Review
and prune old `site_events` records through the database as appropriate; no
automatic retention job is configured. Activity stays separate from responses.

### Verification

Run `tests/site_admin.sql` as `postgres` in SQL Editor. It checks anonymous and
ordinary-user denial, confirmed-admin access, blocked self-promotion, restricted
workflow edits, literal inbox search, payload validation and event rate bounds.
All synthetic users, responses, memberships and events are rolled back. The
script was verified locally against PostgreSQL 18; the full rollback suite
has not been run on the live project. The live owner's confirmed identity was
checked under the authenticated database role: admin authorization succeeded,
and both overview and inbox functions returned the existing response counts.
Live public API checks passed: response reads return no rows; activity,
membership and overview reads are denied; an event for `/admin` is rejected
without storing a record.

Run `node scripts/test-admin-helpers.mjs` for CSV quoting, multiline content
and formula safety checks. Desktop/mobile and light/dark layouts, filters,
status/notes, CSV download and sign-out were exercised with local synthetic
fixtures. The owner successfully completed email sign-in before the grant;
after the grant, refresh that signed-in browser to enter the dashboard.
The agent-controlled preview browser has no owner session. Use
`npm run build`, `npx tsc --noEmit` and targeted ESLint for
frontend checks.
