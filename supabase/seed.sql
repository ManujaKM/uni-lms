-- =============================================================================
-- Sample data: 3 published courses with sections, lessons and free previews.
--
-- Safe to run more than once (fixed ids + ON CONFLICT DO NOTHING).
--   * Local:  supabase db reset         (runs migrations, then this file)
--   * Hosted: paste into Dashboard → SQL Editor → Run
--
-- To remove the sample data later:
--   delete from public.courses where id in (
--     'c0000000-0000-4000-8000-000000000001',
--     'c0000000-0000-4000-8000-000000000002',
--     'c0000000-0000-4000-8000-000000000003');
--   delete from public.announcements where id = 'a0000000-0000-4000-8000-000000000001';
--
-- The free-preview PDF points at lesson-files/<course_id>/intro-notes.pdf.
-- Upload a PDF to that path (Storage → lesson-files) for the preview to open.
-- Video lessons have no bunny_video_id yet; add one after uploading to Bunny.
-- =============================================================================

insert into public.courses
  (id, title, slug, short_code, description, university, year, semester, price_lkr, is_published)
values
  ('c0000000-0000-4000-8000-000000000001',
   'Data Structures and Algorithms',
   'ucsc-data-structures-and-algorithms',
   'DSA',
   E'Master the data structures and algorithms you need for your first-year exams.\n\nWe start from arrays and linked lists, then move through stacks, queues, trees, heaps and hashing, and finish with sorting, searching and Big-O analysis. Every topic has a short video, clear PDF notes and worked past-paper questions.\n\nIdeal for UCSC first-year students who want to understand the concepts, not just memorise them.',
   'UCSC', 1, 2, 4500, true),
  ('c0000000-0000-4000-8000-000000000002',
   'Programming Fundamentals with C',
   'ucsc-programming-fundamentals-c',
   'CPROG',
   E'Learn to program in C from scratch.\n\nVariables, control flow, functions, arrays, pointers, strings, structs and file handling, explained step by step with live coding. Includes practice problems after every lesson and a full revision class before the exam.\n\nNo previous programming experience needed.',
   'UCSC', 1, 1, 4000, true),
  ('c0000000-0000-4000-8000-000000000003',
   'Database Management Systems',
   'sliit-database-management-systems',
   'DBMS',
   E'Design and query relational databases with confidence.\n\nCovers ER modelling, mapping ER to tables, normalisation (1NF to BCNF), SQL (joins, sub-queries, views, aggregates), transactions and indexing, with exam-style questions throughout.\n\nMatches the second-year IT module at SLIIT.',
   'SLIIT', 2, 1, 5000, true)
on conflict (id) do nothing;

insert into public.sections (id, course_id, title, position) values
  -- DSA
  ('5e000000-0000-4000-8000-000000000101', 'c0000000-0000-4000-8000-000000000001', 'Getting started', 1),
  ('5e000000-0000-4000-8000-000000000102', 'c0000000-0000-4000-8000-000000000001', 'Linear data structures', 2),
  ('5e000000-0000-4000-8000-000000000103', 'c0000000-0000-4000-8000-000000000001', 'Trees and hashing', 3),
  -- C
  ('5e000000-0000-4000-8000-000000000201', 'c0000000-0000-4000-8000-000000000002', 'First steps in C', 1),
  ('5e000000-0000-4000-8000-000000000202', 'c0000000-0000-4000-8000-000000000002', 'Pointers and memory', 2),
  -- DBMS
  ('5e000000-0000-4000-8000-000000000301', 'c0000000-0000-4000-8000-000000000003', 'Data modelling', 1),
  ('5e000000-0000-4000-8000-000000000302', 'c0000000-0000-4000-8000-000000000003', 'SQL in practice', 2)
on conflict (id) do nothing;

insert into public.lessons
  (id, section_id, title, type, bunny_video_id, file_path, live_url, live_at, position, is_free_preview)
values
  -- DSA: Getting started
  ('1e000000-0000-4000-8000-000000000101', '5e000000-0000-4000-8000-000000000101', 'Course introduction and study plan', 'video', null, null, null, null, 1, true),
  ('1e000000-0000-4000-8000-000000000102', '5e000000-0000-4000-8000-000000000101', 'Introduction notes: what is a data structure?', 'pdf', null, 'c0000000-0000-4000-8000-000000000001/intro-notes.pdf', null, null, 2, true),
  ('1e000000-0000-4000-8000-000000000103', '5e000000-0000-4000-8000-000000000101', 'Big-O notation explained', 'video', null, null, null, null, 3, false),
  -- DSA: Linear
  ('1e000000-0000-4000-8000-000000000104', '5e000000-0000-4000-8000-000000000102', 'Arrays and linked lists', 'video', null, null, null, null, 1, false),
  ('1e000000-0000-4000-8000-000000000105', '5e000000-0000-4000-8000-000000000102', 'Stacks and queues', 'video', null, null, null, null, 2, false),
  ('1e000000-0000-4000-8000-000000000106', '5e000000-0000-4000-8000-000000000102', 'Linear structures: notes and past-paper questions', 'pdf', null, 'c0000000-0000-4000-8000-000000000001/linear-structures.pdf', null, null, 3, false),
  -- DSA: Trees
  ('1e000000-0000-4000-8000-000000000107', '5e000000-0000-4000-8000-000000000103', 'Binary trees and BSTs', 'video', null, null, null, null, 1, false),
  ('1e000000-0000-4000-8000-000000000108', '5e000000-0000-4000-8000-000000000103', 'Heaps and priority queues', 'video', null, null, null, null, 2, false),
  ('1e000000-0000-4000-8000-000000000109', '5e000000-0000-4000-8000-000000000103', 'Exam revision live class', 'live', null, null, null, '2027-01-17 19:00:00+05:30', 3, false),
  -- C: First steps
  ('1e000000-0000-4000-8000-000000000201', '5e000000-0000-4000-8000-000000000201', 'Setting up and your first C program', 'video', null, null, null, null, 1, true),
  ('1e000000-0000-4000-8000-000000000202', '5e000000-0000-4000-8000-000000000201', 'Variables, types and operators', 'video', null, null, null, null, 2, false),
  ('1e000000-0000-4000-8000-000000000203', '5e000000-0000-4000-8000-000000000201', 'Control flow: if, switch and loops', 'video', null, null, null, null, 3, false),
  -- C: Pointers
  ('1e000000-0000-4000-8000-000000000204', '5e000000-0000-4000-8000-000000000202', 'Pointers made simple', 'video', null, null, null, null, 1, false),
  ('1e000000-0000-4000-8000-000000000205', '5e000000-0000-4000-8000-000000000202', 'Pointer practice problems', 'pdf', null, 'c0000000-0000-4000-8000-000000000002/pointer-practice.pdf', null, null, 2, false),
  -- DBMS: Modelling
  ('1e000000-0000-4000-8000-000000000301', '5e000000-0000-4000-8000-000000000301', 'ER diagrams from a case study', 'video', null, null, null, null, 1, true),
  ('1e000000-0000-4000-8000-000000000302', '5e000000-0000-4000-8000-000000000301', 'Normalisation: 1NF to BCNF', 'video', null, null, null, null, 2, false),
  -- DBMS: SQL
  ('1e000000-0000-4000-8000-000000000303', '5e000000-0000-4000-8000-000000000302', 'Joins and sub-queries', 'video', null, null, null, null, 1, false),
  ('1e000000-0000-4000-8000-000000000304', '5e000000-0000-4000-8000-000000000302', 'SQL cheat sheet', 'pdf', null, 'c0000000-0000-4000-8000-000000000003/sql-cheat-sheet.pdf', null, null, 2, false),
  ('1e000000-0000-4000-8000-000000000305', '5e000000-0000-4000-8000-000000000302', 'Mid-semester Q&A live class', 'live', null, null, null, '2027-01-24 18:30:00+05:30', 3, false)
on conflict (id) do nothing;

insert into public.announcements (id, course_id, title, message) values
  ('a0000000-0000-4000-8000-000000000001', null,
   'Welcome!',
   'New courses for semester 2 are now open. Watch the free previews and message us on WhatsApp if you have questions.')
on conflict (id) do nothing;
