-- =============================================================================
-- UCSC · Year 1 · Semester 2 modules (drafts).
--
-- Needs migration 20261227000000_course_catalogue_fields.sql first.
-- Run in Supabase Dashboard → SQL Editor (paste the whole file → Run), or:
--   psql "$SUPABASE_DB_URL" -f supabase/seed/ucsc_y1s2.sql
--
-- Safe to run again: rows are matched on (university, code). A re-run refreshes
-- the catalogue fields (title, credits, symbol, tint, featured) but never your
-- price, publish status, description or slug, so edits made in the admin panel
-- are kept. Placeholder sections are only added when missing.
--
-- All courses start as unpublished drafts with price 0: set the price and add
-- lessons in /admin/courses, then publish.
-- short_code (used in payment references, e.g. SCS1308-10023) = the module code.
-- =============================================================================

insert into public.courses
  (code, short_code, title, slug, description, credits, symbol, tint, is_featured,
   university, year, semester, price_lkr, is_published)
values
  -- TODO: edit description
  ('SCS1308', 'SCS1308', 'Foundations of Algorithms', 'scs1308-foundations-of-algorithms',
   'Learn how to design and analyse algorithms step by step, with worked examples and exam-style practice.',
   4, 'O(n)', '#E8EDF8', true, 'UCSC', 1, 2, 0, false),
  -- TODO: edit description
  ('SCS1309', 'SCS1309', 'Database Management Systems', 'scs1309-database-management-systems',
   'Build a solid understanding of databases with clear explanations and exam-style practice.',
   4, 'DB', '#E4EEF6', true, 'UCSC', 1, 2, 0, false),
  -- TODO: edit description
  ('SCS1310', 'SCS1310', 'Object Oriented Modelling and Programming', 'scs1310-object-oriented-programming',
   'Learn object oriented modelling and programming step by step, with practical examples and exam-style questions.',
   3, 'OOP', '#EFE8FB', true, 'UCSC', 1, 2, 0, false),
  -- TODO: edit description
  ('SCS1311', 'SCS1311', 'Internet and Web Technologies', 'scs1311-web-technologies',
   'Understand how the internet and the web work, explained simply and linked to exam questions.',
   3, '</>', '#E3F2EC', false, 'UCSC', 1, 2, 0, false),
  -- TODO: edit description
  ('SCS1312', 'SCS1312', 'Operating System Concepts', 'scs1312-operating-systems',
   'Get a clear understanding of operating system concepts, with notes and exam-style practice.',
   3, 'OS', '#FDF1DC', false, 'UCSC', 1, 2, 0, false)
on conflict (university, code) do update set
  title       = excluded.title,
  credits     = excluded.credits,
  symbol      = excluded.symbol,
  tint        = excluded.tint,
  is_featured = excluded.is_featured,
  year        = excluded.year,
  semester    = excluded.semester;

-- Placeholder sections for every module above (added only if missing).
insert into public.sections (course_id, title, position)
select c.id, s.title, s.position
from public.courses c
cross join (values
  ('Lessons', 0),
  ('Past-paper style practice', 1),
  ('Live revision recordings', 2)
) as s (title, position)
where c.university = 'UCSC'
  and c.code in ('SCS1308', 'SCS1309', 'SCS1310', 'SCS1311', 'SCS1312')
  and not exists (
    select 1 from public.sections x
    where x.course_id = c.id and x.title = s.title
  );
