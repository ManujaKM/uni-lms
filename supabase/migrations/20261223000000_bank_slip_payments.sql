-- =============================================================================
-- Payments v1: bank deposit + slip upload (no payment gateway yet).
--
-- Flow:
--   1. The student deposits the fee and writes a reference code on the slip.
--      Reference = course short code + student number, e.g. DSA-10023. It is
--      derived here (never typed by the student), so it can be printed before
--      any payment row exists and stays the same if the slip is re-uploaded.
--   2. The student uploads the slip: a pending payment is created (or the
--      existing pending one is updated) and a pending enrollment is opened.
--   3. An admin approves (enrollment active for 6 months) or rejects with a
--      reason (enrollment stays pending; the student can upload a new slip).
--
-- approve_payment()/reject_payment() also accept trusted server calls
-- (service role), so a payment gateway webhook can reuse them later.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Reference code parts
-- -----------------------------------------------------------------------------

-- Student number: assigned automatically (existing rows are numbered too) and
-- cannot be changed (GENERATED ALWAYS).
alter table public.profiles
  add column student_number integer generated always as identity (start with 10001);
alter table public.profiles
  add constraint profiles_student_number_key unique (student_number);

-- Course short code, e.g. DSA. Shown to students as part of the reference.
alter table public.courses add column short_code text;

update public.courses set short_code = 'DSA'
  where id = 'c0000000-0000-4000-8000-000000000001';
update public.courses set short_code = 'CPROG'
  where id = 'c0000000-0000-4000-8000-000000000002';
update public.courses set short_code = 'DBMS'
  where id = 'c0000000-0000-4000-8000-000000000003';
-- Any other existing course gets a unique placeholder the admin can change.
update public.courses
  set short_code = upper('C' || left(replace(id::text, '-', ''), 6))
  where short_code is null;

alter table public.courses
  alter column short_code set not null,
  add constraint courses_short_code_format
    check (short_code ~ '^[A-Z][A-Z0-9]{1,7}$'),
  add constraint courses_short_code_key unique (short_code);

-- -----------------------------------------------------------------------------
-- Payment details from the slip, and the admin review
-- -----------------------------------------------------------------------------
create type public.deposit_method as enum ('cash_deposit', 'online_transfer', 'cdm');

alter table public.payments
  add column reference_code text,
  add column deposit_date date,
  add column deposited_amount_lkr integer
    check (deposited_amount_lkr > 0 and deposited_amount_lkr <= 10000000),
  add column deposit_method public.deposit_method,
  add column student_note text check (char_length(student_note) <= 500),
  add column submitted_at timestamptz,
  add column reject_reason text check (char_length(reject_reason) <= 300),
  add column reviewed_by uuid references public.profiles (id) on delete set null,
  add column reviewed_at timestamptz;

update public.payments p
  set reference_code = c.short_code || '-' || pr.student_number,
      submitted_at = p.created_at
  from public.courses c, public.profiles pr
  where c.id = p.course_id and pr.id = p.user_id;

alter table public.payments
  alter column reference_code set not null,
  add constraint payments_rejected_has_reason
    check (status <> 'rejected' or reject_reason is not null) not valid;

create index payments_reference_idx on public.payments (reference_code);
create index payments_reviewed_by_idx on public.payments (reviewed_by);

-- -----------------------------------------------------------------------------
-- payments_guard (replaces the version from the initial schema)
-- -----------------------------------------------------------------------------
-- Students may submit a payment and, while it is pending, change only the slip
-- and the deposit details they typed. Everything else is set here or by admins.
create or replace function public.payments_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_price integer;
begin
  -- The reference is always derived, for every caller.
  if tg_op = 'INSERT' then
    select c.short_code || '-' || p.student_number
      into new.reference_code
    from public.courses c, public.profiles p
    where c.id = new.course_id and p.id = new.user_id;
  elsif new.reference_code is distinct from old.reference_code
        and public.is_end_user_request() and not public.is_admin() then
    raise exception 'You cannot change these payment fields' using errcode = '42501';
  end if;

  if not public.is_end_user_request() or public.is_admin() then
    return new;
  end if;

  -- Slips live at payment-slips/<user_id>/<payment_id>/<file>.
  if new.slip_path is not null
     and (split_part(new.slip_path, '/', 1) <> (select auth.uid())::text
          or split_part(new.slip_path, '/', 2) <> new.id::text) then
    raise exception 'Payment slip must be in your own folder' using errcode = '42501';
  end if;

  if tg_op = 'INSERT' then
    select c.price_lkr into v_price
    from public.courses c
    where c.id = new.course_id and c.is_published;

    if v_price is null then
      raise exception 'Course is not available for purchase' using errcode = '42501';
    end if;
    if public.is_enrolled(new.course_id) then
      raise exception 'You are already enrolled in this course' using errcode = '42501';
    end if;

    new.amount_lkr := v_price;
    new.method := 'bank_transfer';
    new.status := 'pending';
    new.admin_note := null;
    new.reject_reason := null;
    new.reviewed_by := null;
    new.reviewed_at := null;
    new.created_at := now();
    new.submitted_at := now();
  else
    if new.user_id is distinct from old.user_id
       or new.course_id is distinct from old.course_id
       or new.amount_lkr is distinct from old.amount_lkr
       or new.method is distinct from old.method
       or new.status is distinct from old.status
       or new.admin_note is distinct from old.admin_note
       or new.reject_reason is distinct from old.reject_reason
       or new.reviewed_by is distinct from old.reviewed_by
       or new.reviewed_at is distinct from old.reviewed_at
       or new.created_at is distinct from old.created_at then
      raise exception 'You cannot change these payment fields' using errcode = '42501';
    end if;
    new.submitted_at := now();
  end if;

  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- A new pending payment opens a pending enrollment (students cannot write
-- enrollments themselves). An active, unexpired enrollment is never touched.
-- -----------------------------------------------------------------------------
create function public.payments_open_enrollment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.enrollments (user_id, course_id, status)
  values (new.user_id, new.course_id, 'pending')
  on conflict (user_id, course_id) do update
    set status = 'pending', expires_at = null
    where public.enrollments.status <> 'active'
       or public.enrollments.expires_at <= now();
  return null;
end;
$$;

create trigger payments_open_enrollment
  after insert on public.payments
  for each row
  when (new.status = 'pending')
  execute function public.payments_open_enrollment();

revoke execute on function public.payments_open_enrollment() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- Review: admins (or trusted server code with the service role)
-- -----------------------------------------------------------------------------

-- Approve a pending payment and open the course for 6 months from now.
-- Returns the new expiry time.
create function public.approve_payment(p_payment_id uuid)
returns timestamptz
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user uuid;
  v_course uuid;
  v_expires timestamptz := now() + interval '6 months';
begin
  if public.is_end_user_request() and not public.is_admin() then
    raise exception 'Only admins can review payments' using errcode = '42501';
  end if;

  update public.payments
    set status = 'approved',
        reviewed_by = auth.uid(),
        reviewed_at = now(),
        reject_reason = null
    where id = p_payment_id and status = 'pending'
    returning user_id, course_id into v_user, v_course;

  if v_user is null then
    raise exception 'This payment is not waiting for review' using errcode = 'P0002';
  end if;

  insert into public.enrollments (user_id, course_id, status, expires_at)
  values (v_user, v_course, 'active', v_expires)
  on conflict (user_id, course_id) do update
    set status = 'active', expires_at = excluded.expires_at;

  return v_expires;
end;
$$;

-- Reject a pending payment. The enrollment stays pending, so the student can
-- upload a new slip.
create function public.reject_payment(p_payment_id uuid, p_reason text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_reason text := btrim(coalesce(p_reason, ''));
begin
  if public.is_end_user_request() and not public.is_admin() then
    raise exception 'Only admins can review payments' using errcode = '42501';
  end if;
  if char_length(v_reason) < 3 or char_length(v_reason) > 300 then
    raise exception 'Give a reason (3 to 300 characters)' using errcode = '22023';
  end if;

  update public.payments
    set status = 'rejected',
        reject_reason = v_reason,
        reviewed_by = auth.uid(),
        reviewed_at = now()
    where id = p_payment_id and status = 'pending';

  if not found then
    raise exception 'This payment is not waiting for review' using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function public.approve_payment(uuid) from public, anon;
revoke execute on function public.reject_payment(uuid, text) from public, anon;
grant execute on function public.approve_payment(uuid) to authenticated, service_role;
grant execute on function public.reject_payment(uuid, text) to authenticated, service_role;
