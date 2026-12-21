-- =============================================================================
-- Initial schema: profiles, courses, sections, lessons, enrollments, payments,
-- announcements, helper functions, RLS policies and storage buckets.
--
-- Access model (see CLAUDE.md):
--   * Public catalogue: published courses + sections are readable by anyone.
--     Lesson titles/outline come from get_course_outline(), never from the
--     lessons table directly, so video ids / file paths / live links stay hidden.
--   * The lessons table itself is readable only by admins, by students with an
--     active enrollment, or for rows marked is_free_preview on published courses.
--   * Students read their own profile, enrollments and payments. They can edit
--     only safe fields; guard triggers block privilege escalation.
--   * Admins (profiles.role = 'admin') can do everything.
--   * Trusted server code (service role) and the SQL editor bypass the guards.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
create type public.user_role as enum ('student', 'admin');
create type public.lesson_type as enum ('video', 'pdf', 'live');
create type public.enrollment_status as enum ('pending', 'active', 'expired');
create type public.payment_method as enum ('bank_transfer', 'payhere');
create type public.payment_status as enum ('pending', 'approved', 'rejected');

-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  university text,
  role public.user_role not null default 'student',
  created_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  university text not null,
  year smallint not null check (year between 1 and 4),
  semester smallint not null check (semester between 1 and 2),
  price_lkr integer not null default 0 check (price_lkr >= 0),
  thumbnail_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.sections (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null,
  position integer not null default 0
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections (id) on delete cascade,
  title text not null,
  type public.lesson_type not null,
  bunny_video_id text,   -- secret: only via RLS-gated reads
  file_path text,        -- secret: object path in the "lesson-files" bucket
  live_url text,         -- secret: meeting link
  live_at timestamptz,
  position integer not null default 0,
  is_free_preview boolean not null default false
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete restrict,
  status public.enrollment_status not null default 'pending',
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete restrict,
  amount_lkr integer not null check (amount_lkr >= 0),
  method public.payment_method not null,
  slip_path text,        -- object path in the "payment-slips" bucket
  status public.payment_status not null default 'pending',
  admin_note text,
  created_at timestamptz not null default now()
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses (id) on delete cascade, -- null = global
  title text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Indexes (foreign keys + common filters)
-- -----------------------------------------------------------------------------
create index courses_published_idx on public.courses (university, year, semester) where is_published;
create index sections_course_idx on public.sections (course_id, position);
create index lessons_section_idx on public.lessons (section_id, position);
create index lessons_file_path_idx on public.lessons (file_path) where file_path is not null;
create index enrollments_course_idx on public.enrollments (course_id);
create index payments_user_idx on public.payments (user_id);
create index payments_course_idx on public.payments (course_id);
create index payments_status_idx on public.payments (status, created_at);
create index announcements_course_idx on public.announcements (course_id, created_at desc);
-- At most one pending payment per student per course (stops duplicate submissions).
create unique index payments_one_pending_idx on public.payments (user_id, course_id) where status = 'pending';

-- -----------------------------------------------------------------------------
-- Helper functions
-- SECURITY DEFINER so they can read profiles/enrollments without recursing
-- through RLS. search_path is pinned to '' so every name is schema-qualified.
-- -----------------------------------------------------------------------------

-- True when the current user is an admin.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

-- True when the current user has an active, unexpired enrollment in the course.
create function public.is_enrolled(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.enrollments e
    where e.user_id = (select auth.uid())
      and e.course_id = p_course_id
      and e.status = 'active'
      and (e.expires_at is null or e.expires_at > now())
  );
$$;

-- True when the request comes from an end user via the API (anon or
-- authenticated JWT). False for the service role and the SQL editor, which
-- are trusted and skip the guard triggers below.
create function public.is_end_user_request()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'role', '') in ('anon', 'authenticated');
$$;

-- Public course outline: section + lesson titles only, no secret columns.
-- Works for published courses (anyone), enrolled students and admins.
create function public.get_course_outline(p_course_id uuid)
returns table (
  section_id uuid,
  section_title text,
  section_position integer,
  lesson_id uuid,
  lesson_title text,
  lesson_type public.lesson_type,
  live_at timestamptz,
  lesson_position integer,
  is_free_preview boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, s.title, s.position,
         l.id, l.title, l.type, l.live_at, l.position, l.is_free_preview
  from public.sections s
  join public.courses c on c.id = s.course_id
  left join public.lessons l on l.section_id = s.id
  where s.course_id = p_course_id
    and (c.is_published or public.is_enrolled(c.id) or public.is_admin())
  order by s.position, s.id, l.position, l.id;
$$;

-- Storage helper: may the current user read this object in "lesson-files"?
-- The object must be attached to a lesson the user can access.
create function public.can_read_lesson_file(p_object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1
    from public.lessons l
    join public.sections s on s.id = l.section_id
    join public.courses c on c.id = s.course_id
    where l.file_path = p_object_name
      and ((c.is_published and l.is_free_preview) or public.is_enrolled(c.id))
  );
$$;

-- -----------------------------------------------------------------------------
-- Triggers
-- -----------------------------------------------------------------------------

-- Create a profile row for every new auth user. Role is always 'student';
-- never trust user metadata for the role.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, university)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')), ''),
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'university'), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Students may edit their name/phone/university, but never their role.
create function public.profiles_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.is_end_user_request() and not public.is_admin() then
    if new.role is distinct from old.role
       or new.id is distinct from old.id
       or new.created_at is distinct from old.created_at then
      raise exception 'You cannot change these profile fields' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

create trigger profiles_guard
  before update on public.profiles
  for each row execute function public.profiles_guard();

-- Students may submit a payment (always 'pending', amount = course price) and,
-- while it is pending, change only the method and slip. Approving/rejecting
-- and notes are admin-only.
create function public.payments_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_price integer;
begin
  if not public.is_end_user_request() or public.is_admin() then
    return new;
  end if;

  if new.slip_path is not null
     and split_part(new.slip_path, '/', 1) <> (select auth.uid())::text then
    raise exception 'Payment slip must be in your own folder' using errcode = '42501';
  end if;

  if tg_op = 'INSERT' then
    select c.price_lkr into v_price
    from public.courses c
    where c.id = new.course_id and c.is_published;

    if v_price is null then
      raise exception 'Course is not available for purchase' using errcode = '42501';
    end if;

    new.amount_lkr := v_price;
    new.status := 'pending';
    new.admin_note := null;
    new.created_at := now();
  else
    if new.user_id is distinct from old.user_id
       or new.course_id is distinct from old.course_id
       or new.amount_lkr is distinct from old.amount_lkr
       or new.status is distinct from old.status
       or new.admin_note is distinct from old.admin_note
       or new.created_at is distinct from old.created_at then
      raise exception 'You cannot change these payment fields' using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

create trigger payments_guard
  before insert or update on public.payments
  for each row execute function public.payments_guard();

-- Trigger functions are not meant to be called directly.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.profiles_guard() from public, anon, authenticated;
revoke execute on function public.payments_guard() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- Table privileges (explicit; RLS below decides which rows)
-- -----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.courses, public.sections, public.lessons, public.announcements to anon;
grant select, insert, update, delete on
  public.profiles, public.courses, public.sections, public.lessons,
  public.enrollments, public.payments, public.announcements
  to authenticated;
grant all on
  public.profiles, public.courses, public.sections, public.lessons,
  public.enrollments, public.payments, public.announcements
  to service_role;

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.sections enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.payments enable row level security;
alter table public.announcements enable row level security;

-- profiles --------------------------------------------------------------------
create policy "Users read own profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy "Users update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Admins manage profiles" on public.profiles
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- courses ---------------------------------------------------------------------
create policy "Anyone reads published or enrolled courses" on public.courses
  for select to anon, authenticated
  using (is_published or public.is_enrolled(id));

create policy "Admins manage courses" on public.courses
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- sections --------------------------------------------------------------------
create policy "Anyone reads sections of visible courses" on public.sections
  for select to anon, authenticated
  using (exists (
    select 1 from public.courses c
    where c.id = sections.course_id
      and (c.is_published or public.is_enrolled(c.id))
  ));

create policy "Admins manage sections" on public.sections
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- lessons ---------------------------------------------------------------------
-- Full rows (incl. bunny_video_id, file_path, live_url) only for enrolled
-- students or free previews. Everyone else uses get_course_outline().
create policy "Enrolled students and free previews read lessons" on public.lessons
  for select to anon, authenticated
  using (exists (
    select 1
    from public.sections s
    join public.courses c on c.id = s.course_id
    where s.id = lessons.section_id
      and ((c.is_published and lessons.is_free_preview) or public.is_enrolled(c.id))
  ));

create policy "Admins manage lessons" on public.lessons
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- enrollments -----------------------------------------------------------------
-- Students can only read. Enrollments are created/activated by admins or
-- trusted server code after a payment is approved.
create policy "Students read own enrollments" on public.enrollments
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Admins manage enrollments" on public.enrollments
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- payments --------------------------------------------------------------------
create policy "Students read own payments" on public.payments
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Students submit own payments" on public.payments
  for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending');

create policy "Students update own pending payments" on public.payments
  for update to authenticated
  using (user_id = (select auth.uid()) and status = 'pending')
  with check (user_id = (select auth.uid()) and status = 'pending');

create policy "Admins manage payments" on public.payments
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- announcements ---------------------------------------------------------------
create policy "Read global and enrolled-course announcements" on public.announcements
  for select to anon, authenticated
  using (course_id is null or public.is_enrolled(course_id));

create policy "Admins manage announcements" on public.announcements
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- Storage buckets (both private: access only via policies / signed URLs)
-- Path conventions:
--   payment-slips/<user_id>/<filename>
--   lesson-files/<course_id>/<filename>   (must match lessons.file_path)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('payment-slips', 'payment-slips', false, 5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('lesson-files', 'lesson-files', false, 52428800,
    array['application/pdf'])
on conflict (id) do nothing;

-- payment-slips: students upload/read only inside their own folder.
-- No student update/delete, so a submitted slip cannot be swapped out.
create policy "Students upload own payment slips" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'payment-slips'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Students read own payment slips" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'payment-slips'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Admins manage payment slips" on storage.objects
  for all to authenticated
  using (bucket_id = 'payment-slips' and (select public.is_admin()))
  with check (bucket_id = 'payment-slips' and (select public.is_admin()));

-- lesson-files: readable when attached to a lesson the user can access.
create policy "Enrolled students read lesson files" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'lesson-files' and public.can_read_lesson_file(name));

create policy "Admins manage lesson files" on storage.objects
  for all to authenticated
  using (bucket_id = 'lesson-files' and (select public.is_admin()))
  with check (bucket_id = 'lesson-files' and (select public.is_admin()));
