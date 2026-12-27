-- Home page content settings, lead capture, and a public list of upcoming live
-- classes (no join links).

-- site_settings -----------------------------------------------------------------
-- One row per setting; value is JSON, validated by the app (src/lib/settings).
create table public.site_settings (
  key text primary key check (key ~ '^[a-z][a-z0-9_]{1,62}$'),
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

alter table public.site_settings enable row level security;

create policy "Anyone reads site settings" on public.site_settings
  for select to anon, authenticated
  using (true);

create policy "Admins manage site settings" on public.site_settings
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create function public.site_settings_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

create trigger site_settings_touch
  before insert or update on public.site_settings
  for each row execute function public.site_settings_touch();

-- Starting values (edit them at /admin/settings).
insert into public.site_settings (key, value) values
  ('announcement_bar', '{"text": "", "link_label": "View courses", "link_href": "/courses", "ends_at": null}'),
  ('home_sample', '{"lesson_id": null, "points": []}'),
  ('bundle_discount_percent', '15'),
  ('approval_hours', '24'),
  ('lead_magnet', '{"title": "Free practice set for SCS1302 Discrete Maths", "description": "Exam-style questions with worked answers, to check where you stand before the exam.", "pdf_path": "", "whatsapp_channel_url": ""}')
on conflict (key) do nothing;

-- leads --------------------------------------------------------------------------
-- Written only by server code (service role) after validation and rate limiting,
-- so there is no insert policy: the public API cannot bypass those checks.
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  phone text not null check (phone ~ '^\+947[0-9]{8}$'),
  email text check (email is null or char_length(email) <= 254),
  university text not null check (char_length(university) between 2 and 60),
  resource text not null check (char_length(resource) <= 200),
  consent boolean not null check (consent),
  created_at timestamptz not null default now()
);

create index leads_created_at_idx on public.leads (created_at desc);

alter table public.leads enable row level security;

create policy "Admins read leads" on public.leads
  for select to authenticated
  using ((select public.is_admin()));

create policy "Admins delete leads" on public.leads
  for delete to authenticated
  using ((select public.is_admin()));

-- upcoming live classes ------------------------------------------------------------
-- Lessons are secret by RLS. This returns only the public parts (title, time and
-- the course) of future live lessons on published courses: never live_url.
create function public.get_upcoming_live_classes(p_limit integer default 3)
returns table (
  lesson_id uuid,
  lesson_title text,
  live_at timestamptz,
  course_title text,
  course_code text,
  course_slug text,
  university text
)
language sql
stable
security definer
set search_path = ''
as $$
  select l.id, l.title, l.live_at, c.title, c.code, c.slug, c.university
  from public.lessons l
  join public.sections s on s.id = l.section_id
  join public.courses c on c.id = s.course_id
  where l.type = 'live'
    and l.live_at > now()
    and c.is_published
  order by l.live_at
  limit least(greatest(coalesce(p_limit, 3), 1), 10);
$$;

revoke execute on function public.get_upcoming_live_classes(integer) from public;
grant execute on function public.get_upcoming_live_classes(integer) to anon, authenticated;
