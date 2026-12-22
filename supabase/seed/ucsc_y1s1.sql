-- =============================================================================
-- UCSC · Year 1 · Semester 1 modules (drafts).
--
-- Needs migration 20261227000000_course_catalogue_fields.sql first.
-- Run in Supabase Dashboard → SQL Editor (paste the whole file → Run), or:
--   psql "$SUPABASE_DB_URL" -f supabase/seed/ucsc_y1s1.sql
--
-- Safe to run again: rows are matched on (university, code). A re-run refreshes
-- the catalogue fields (title, credits, symbol, tint, featured) but never your
-- price, publish status, description or slug, so edits made in the admin panel
-- are kept. Placeholder sections are only added when missing.
--
-- All courses start as unpublished drafts with price 0: set the price and add
-- lessons in /admin/courses, then publish.
-- short_code (used in payment references, e.g. SCS1301-10023) = the module code.
-- =============================================================================

insert into public.courses
  (code, short_code, title, slug, description, credits, symbol, tint, is_featured,
   university, year, semester, price_lkr, is_published)
values
  -- TODO: edit description
  ('SCS1301', 'SCS1301', 'Data Structures and Program Design in C', 'scs1301-data-structures-c',
   'Learn C programming and core data structures step by step, with exam-style practice.',
   4, 'C', '#E8EDF8', true, 'UCSC', 1, 1, 0, false),
  -- TODO: edit description
  ('SCS1302', 'SCS1302', 'Discrete Mathematics', 'scs1302-discrete-mathematics',
   'Build a solid foundation in discrete mathematics with clear explanations and exam-style practice.',
   2, '∧∨', '#EFE8FB', true, 'UCSC', 1, 1, 0, false),
  -- TODO: edit description
  ('SCS1303', 'SCS1303', 'Introduction to Software Engineering', 'scs1303-software-engineering',
   'Understand the main ideas of software engineering, explained simply and linked to exam questions.',
   2, 'SE', '#E3F2EC', false, 'UCSC', 1, 1, 0, false),
  -- TODO: edit description
  ('SCS1304', 'SCS1304', 'Problem Solving Strategies and Computation Approaches', 'scs1304-problem-solving',
   'Practise structured problem solving step by step, with worked examples and exam-style questions.',
   2, '{ }', '#FDF1DC', false, 'UCSC', 1, 1, 0, false),
  -- TODO: edit description
  ('SCS1305', 'SCS1305', 'Computer Systems', 'scs1305-computer-systems',
   'Get a clear understanding of how computer systems work, with notes and exam-style practice.',
   2, 'CPU', '#E4EEF6', false, 'UCSC', 1, 1, 0, false),
  -- TODO: edit description
  ('SCS1306', 'SCS1306', 'Linear Algebra', 'scs1306-linear-algebra',
   'Learn linear algebra step by step, with worked examples and exam-style practice.',
   2, '[A]', '#FCE8E4', true, 'UCSC', 1, 1, 0, false),
  -- TODO: edit description
  ('SCS1307', 'SCS1307', 'Probability and Statistics', 'scs1307-probability-statistics',
   'Build confidence in probability and statistics with clear explanations and exam-style questions.',
   2, 'σ', '#E6F3F1', true, 'UCSC', 1, 1, 0, false),
  -- TODO: edit description
  ('ENH1301', 'ENH1301', 'Application Laboratory', 'enh1301-application-laboratory',
   'Guided practice for the application laboratory, explained step by step.',
   1, 'LAB', '#EEF0F4', false, 'UCSC', 1, 1, 0, false),
  -- TODO: edit description
  ('ENH1302', 'ENH1302', 'Communication Skills', 'enh1302-communication-skills',
   'Improve your communication skills with practical lessons and exam-focused practice.',
   1, 'EN', '#EEF0F4', false, 'UCSC', 1, 1, 0, false)
on conflict (university, code) do update set
  title       = excluded.title,
  credits     = excluded.credits,
  symbol      = excluded.symbol,
  tint        = excluded.tint,
  is_featured = excluded.is_featured,
  year        = excluded.year,
  semester    = excluded.semester;

-- Placeholder sections for the SCS modules (added only if missing).
insert into public.sections (course_id, title, position)
select c.id, s.title, s.position
from public.courses c
cross join (values
  ('Lessons', 0),
  ('Past-paper style practice', 1),
  ('Live revision recordings', 2)
) as s (title, position)
where c.university = 'UCSC'
  and c.code in ('SCS1301', 'SCS1302', 'SCS1303', 'SCS1304', 'SCS1305', 'SCS1306', 'SCS1307')
  and not exists (
    select 1 from public.sections x
    where x.course_id = c.id and x.title = s.title
  );
