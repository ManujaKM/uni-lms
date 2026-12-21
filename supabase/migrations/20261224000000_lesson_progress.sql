-- =============================================================================
-- Lesson progress: which lessons a student has completed.
--
-- One row per (student, lesson) = completed. Unmarking deletes the row.
-- Students read and write only their own rows, and can only mark lessons of
-- courses they are actively enrolled in. completed_at is set by the database.
-- =============================================================================

create table public.lesson_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create index lesson_progress_lesson_idx on public.lesson_progress (lesson_id);

alter table public.lesson_progress enable row level security;

-- Column-level insert: students cannot choose completed_at.
grant select, delete on public.lesson_progress to authenticated;
grant insert (user_id, lesson_id) on public.lesson_progress to authenticated;
grant all on public.lesson_progress to service_role;

-- Course of a lesson, for the policy below (SECURITY DEFINER: lessons RLS
-- would otherwise hide rows and make the check depend on caller visibility).
create function public.lesson_course_id(p_lesson_id uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select s.course_id
  from public.lessons l
  join public.sections s on s.id = l.section_id
  where l.id = p_lesson_id;
$$;

revoke execute on function public.lesson_course_id(uuid) from public, anon;
grant execute on function public.lesson_course_id(uuid) to authenticated;

create policy "Students read own progress" on public.lesson_progress
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "Enrolled students mark lessons complete" on public.lesson_progress
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and public.is_enrolled(public.lesson_course_id(lesson_id))
  );

create policy "Students unmark own progress" on public.lesson_progress
  for delete to authenticated
  using (user_id = (select auth.uid()));
