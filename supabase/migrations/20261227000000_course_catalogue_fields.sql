-- Catalogue fields for courses: official module code, credits, card artwork and
-- a "featured" flag for the home page.
--
--   code         official module code, e.g. 'SCS1301' (unique per university)
--   credits      credit value of the module
--   symbol       short label drawn on the course card, e.g. 'C', '∧∨', '[A]'
--   tint         hex colour of the card header, e.g. '#E8EDF8'
--   is_featured  shown in "Featured courses" on the home page (when published)

alter table public.courses
  add column code text,
  add column credits smallint,
  add column symbol text,
  add column tint text,
  add column is_featured boolean not null default false;

alter table public.courses
  add constraint courses_code_format
    check (code is null or code ~ '^[A-Z]{2,5}[0-9]{3,5}$'),
  add constraint courses_credits_range
    check (credits is null or credits between 1 and 12),
  add constraint courses_symbol_length
    check (symbol is null or char_length(symbol) between 1 and 6),
  -- Only plain #RRGGBB: the value is used as a CSS colour on the card.
  add constraint courses_tint_hex
    check (tint is null or tint ~ '^#[0-9A-Fa-f]{6}$');

-- The same module can't be added twice for a university (codes are optional).
create unique index courses_university_code_key
  on public.courses (university, code);

create index courses_featured_idx
  on public.courses (is_featured)
  where is_featured and is_published;

-- Keep the artwork of the existing sample courses (it used to come from code).
update public.courses set symbol = 'DSA', tint = '#E8EDF8'
  where short_code = 'DSA' and symbol is null;
update public.courses set symbol = 'C', tint = '#E4EEF6'
  where short_code = 'CPROG' and symbol is null;
update public.courses set symbol = 'DB', tint = '#E3F2EC'
  where short_code = 'DBMS' and symbol is null;
