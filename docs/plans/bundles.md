# Semester bundles: plan (not built yet)

The home page pricing card already shows a "Semester bundle" price: published core
modules of one university/term, minus `bundle_discount_percent` (site_settings).
Checkout is not built: the card sends students to the semester's course list and
WhatsApp. This plan adds real bundle checkout (one deposit, several enrollments).

It touches the payment guard triggers, which are security-critical, so it ships as
its own migration and review.

## 1. Migration `2027xxxxxxxxxx_bundles.sql`

```sql
create table public.bundles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  university text not null,
  year smallint not null check (year between 1 and 4),
  semester smallint not null check (semester in (1, 2)),
  discount_percent smallint not null check (discount_percent between 0 and 60),
  course_ids uuid[] not null check (cardinality(course_ids) >= 2),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.bundles enable row level security;
create policy "Anyone reads published bundles" on public.bundles
  for select to anon, authenticated using (is_published);
create policy "Admins manage bundles" on public.bundles
  for all to authenticated using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Price is always computed in the database, never sent by the browser.
create function public.bundle_price(p_bundle_id uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select round(sum(c.price_lkr) * (100 - b.discount_percent) / 100.0)::int
  from public.bundles b join public.courses c on c.id = any (b.course_ids)
  where b.id = p_bundle_id and c.is_published;
$$;

alter table public.payments
  add column bundle_id uuid references public.bundles (id),
  alter column course_id drop not null,
  add constraint payments_course_or_bundle
    check ((course_id is null) <> (bundle_id is null));
```

## 2. Database changes

- `payments_guard`: when `bundle_id` is set, force `amount_lkr = bundle_price(bundle_id)`,
  `status = 'pending'`, and a reference code from the bundle slug + student number.
  Unique index: one pending payment per student per bundle.
- Pending-enrollment trigger: for a bundle payment, open a pending enrollment for every
  course in `course_ids` the student isn't already actively enrolled in.
- `approve_payment()`: activate all of those enrollments (now + 6 months).
  `reject_payment()`: unchanged (they stay pending).

## 3. App changes

- `/enroll/bundle/[slug]`: same two steps as a course (bank details, slip upload),
  in `src/lib/payments/` with a `kind: "course" | "bundle"` input.
- Admin: `/admin/bundles` (create from a university/term, pick courses, discount,
  publish) and bundle payments in `/admin/payments`.
- Pricing card: link "Get the bundle" to `/enroll/bundle/[slug]` when a published
  bundle exists.

## 4. Tests before release

Anon/student cannot set the amount, approve, or read other payments; approving a
bundle activates exactly its courses; a student already enrolled in one course
pays the full bundle price (or decide on a credit rule first).
