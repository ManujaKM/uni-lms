-- =============================================================================
-- Admin: atomic reordering of sections and lessons.
--
-- Each function takes the complete new order as an array of ids and rewrites
-- position = 1..n in a single statement (one transaction). The array must
-- contain every child of the parent exactly once.
--
-- SECURITY INVOKER: runs with the caller's rights, so the admin RLS policies
-- still apply; the explicit is_admin() check gives a clear error message.
-- =============================================================================

create function public.reorder_sections(p_course_id uuid, p_section_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can reorder sections' using errcode = '42501';
  end if;

  if cardinality(p_section_ids) <> (select count(distinct x) from unnest(p_section_ids) as t(x))
     or (select array_agg(s.id order by s.id) from public.sections s where s.course_id = p_course_id)
        is distinct from (select array_agg(x order by x) from unnest(p_section_ids) as t(x)) then
    raise exception 'Section list does not match this course' using errcode = '22023';
  end if;

  update public.sections s
  set position = o.ord
  from unnest(p_section_ids) with ordinality as o(sid, ord)
  where s.id = o.sid;
end;
$$;

create function public.reorder_lessons(p_section_id uuid, p_lesson_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can reorder lessons' using errcode = '42501';
  end if;

  if cardinality(p_lesson_ids) <> (select count(distinct x) from unnest(p_lesson_ids) as t(x))
     or (select array_agg(l.id order by l.id) from public.lessons l where l.section_id = p_section_id)
        is distinct from (select array_agg(x order by x) from unnest(p_lesson_ids) as t(x)) then
    raise exception 'Lesson list does not match this section' using errcode = '22023';
  end if;

  update public.lessons l
  set position = o.ord
  from unnest(p_lesson_ids) with ordinality as o(lid, ord)
  where l.id = o.lid;
end;
$$;

revoke execute on function public.reorder_sections(uuid, uuid[]) from public, anon;
revoke execute on function public.reorder_lessons(uuid, uuid[]) from public, anon;
grant execute on function public.reorder_sections(uuid, uuid[]) to authenticated;
grant execute on function public.reorder_lessons(uuid, uuid[]) to authenticated;
