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
