-- =============================================================================
-- Step 9: security hardening
--
--  1. Live lessons can never be free previews (the meeting link would be public).
--  2. Global announcements are for signed-in users only.
--  3. Profiles: length/format checks, and students cannot blank out the name or
--     phone shown in the video watermark.
--  4. Payment slips: at most 10 uploads per student per 24 hours (storage policy),
--     so the bucket can't be filled by calling the Storage API directly.
--  5. Device limit: at most 2 signed-in sessions per student (user_sessions).
--     A newer sign-in revokes the oldest. Paid content (is_enrolled) needs a
--     registered, unrevoked session.
--  6. Rate limiting: fixed-window counters (rate_limits), used by server code
--     with the service role for login, sign-up, password reset and slip uploads.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Live lessons are never free previews
-- -----------------------------------------------------------------------------
update public.lessons set is_free_preview = false
where type = 'live' and is_free_preview;

alter table public.lessons
  add constraint lessons_live_not_free_preview
  check (not (type = 'live' and is_free_preview));

-- -----------------------------------------------------------------------------
-- 2. Global announcements: signed-in users only (anon no longer reads any)
-- -----------------------------------------------------------------------------
drop policy "Read global and enrolled-course announcements" on public.announcements;

create policy "Students read global and enrolled-course announcements"
  on public.announcements
  for select to authenticated
  using (course_id is null or public.is_enrolled(course_id));

revoke select on public.announcements from anon;

-- -----------------------------------------------------------------------------
-- 3. Profiles
-- -----------------------------------------------------------------------------
-- NOT VALID: checked for every new or changed row, existing rows are left alone.
alter table public.profiles
  add constraint profiles_full_name_length
    check (full_name is null or char_length(full_name) between 1 and 100) not valid,
  add constraint profiles_phone_format
    check (phone is null or phone ~ '^\+947[0-9]{8}$') not valid,
  add constraint profiles_university_length
    check (university is null or char_length(university) <= 100) not valid;

create or replace function public.profiles_guard()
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
    -- The name and phone are shown in the video watermark: once set, they
    -- can be changed but not removed.
    if (old.full_name is not null and nullif(trim(new.full_name), '') is null)
       or (old.phone is not null and new.phone is null) then
      raise exception 'Name and phone cannot be removed' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 4. Payment slips: max 10 uploads per student per 24 hours
-- -----------------------------------------------------------------------------
create function public.can_upload_payment_slip()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (
    select count(*)
    from storage.objects o
    where o.bucket_id = 'payment-slips'
      and (storage.foldername(o.name))[1] = (select auth.uid())::text
      and o.created_at > now() - interval '24 hours'
  ) < 10;
$$;

revoke execute on function public.can_upload_payment_slip() from public, anon;
grant execute on function public.can_upload_payment_slip() to authenticated;

drop policy "Students upload own payment slips" on storage.objects;

create policy "Students upload own payment slips" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'payment-slips'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.can_upload_payment_slip()
  );

-- -----------------------------------------------------------------------------
-- 5. Device / session limit
-- -----------------------------------------------------------------------------
create table public.user_sessions (
  -- = auth.sessions.id = the "session_id" claim of the user's access token
  session_id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  user_agent text,
  ip text,
  -- when the user signed in (auth.sessions.created_at)
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_reason text check (revoked_reason in ('device_limit', 'ended'))
);

create index user_sessions_user_idx on public.user_sessions (user_id, created_at desc);

alter table public.user_sessions enable row level security;

-- Read-only for users; rows are written only by the functions below.
grant select on public.user_sessions to authenticated;
grant all on public.user_sessions to service_role;

create policy "Users read own sessions" on public.user_sessions
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create function public.current_session_id()
returns uuid
language sql
stable
set search_path = ''
as $$
  select nullif(auth.jwt() ->> 'session_id', '')::uuid;
$$;

-- True when the request's session is registered, not revoked and still exists.
create function public.session_is_active()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_sessions us
    join auth.sessions s on s.id = us.session_id
    where us.session_id = public.current_session_id()
      and us.user_id = (select auth.uid())
      and us.revoked_at is null
  );
$$;

-- Registers the current session (first call after sign-in) and enforces the
-- limit: students keep their 2 newest sessions, older ones are revoked and
-- deleted from auth.sessions (their refresh tokens go with them). Admins have
-- no limit. Returns false when the current session is no longer allowed.
-- Called by the app on every signed-in request (src/lib/supabase/proxy.ts).
create function public.register_session(
  p_user_agent text default null,
  p_ip text default null
)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_sid uuid := public.current_session_id();
  v_signed_in_at timestamptz;
  v_row public.user_sessions;
  v_doomed uuid[];
begin
  if v_uid is null or v_sid is null then
    return false;
  end if;

  select s.created_at into v_signed_in_at
  from auth.sessions s
  where s.id = v_sid and s.user_id = v_uid;
  if not found then
    return false; -- signed out or revoked
  end if;

  select * into v_row from public.user_sessions where session_id = v_sid;
  if found then
    if v_row.user_id <> v_uid or v_row.revoked_at is not null then
      return false;
    end if;
    if v_row.last_seen_at < now() - interval '5 minutes' then
      update public.user_sessions set last_seen_at = now() where session_id = v_sid;
    end if;
    return true;
  end if;

  -- New session. Serialise registrations of the same user.
  perform 1 from public.profiles where id = v_uid for update;

  insert into public.user_sessions (session_id, user_id, user_agent, ip, created_at)
  values (v_sid, v_uid, left(p_user_agent, 300), left(p_ip, 64), v_signed_in_at)
  on conflict (session_id) do nothing;

  -- Forget sessions that ended (sign-out, expiry).
  update public.user_sessions us
  set revoked_at = now(), revoked_reason = 'ended'
  where us.user_id = v_uid
    and us.revoked_at is null
    and not exists (select 1 from auth.sessions s where s.id = us.session_id);

  if public.is_admin() then
    return true;
  end if;

  select coalesce(array_agg(session_id), '{}') into v_doomed
  from (
    select session_id
    from public.user_sessions
    where user_id = v_uid and revoked_at is null
    order by created_at desc, session_id desc
    offset 2
  ) older;

  if cardinality(v_doomed) > 0 then
    update public.user_sessions
    set revoked_at = now(), revoked_reason = 'device_limit'
    where session_id = any (v_doomed);

    -- Sign them out for real. If the platform ever refuses this, the rows
    -- above still block them: the app and is_enrolled() check user_sessions.
    begin
      delete from auth.sessions where id = any (v_doomed) and user_id = v_uid;
    exception when insufficient_privilege then
      raise warning 'register_session: cannot delete from auth.sessions';
    end;
  end if;

  return not (v_sid = any (v_doomed));
end;
$$;

revoke execute on function public.current_session_id() from public, anon;
revoke execute on function public.session_is_active() from public, anon;
revoke execute on function public.register_session(text, text) from public, anon;
grant execute on function public.current_session_id() to authenticated, service_role;
grant execute on function public.session_is_active() to authenticated, service_role;
grant execute on function public.register_session(text, text) to authenticated;

-- Paid content needs an active enrollment AND an active session, so a session
-- signed out by the device limit loses access at once, even with a token that
-- has not expired yet.
create or replace function public.is_enrolled(p_course_id uuid)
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
  ) and public.session_is_active();
$$;

-- -----------------------------------------------------------------------------
-- 6. Rate limiting (fixed window). Server code only, via the service role.
-- -----------------------------------------------------------------------------
create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (key, window_start)
);

alter table public.rate_limits enable row level security;
-- No policies: anon/authenticated have no access at all.
revoke all on public.rate_limits from anon, authenticated;
grant all on public.rate_limits to service_role;

-- Counts one hit for p_key and returns true while the key is within p_limit
-- hits in the current p_window_seconds window.
create function public.check_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_window timestamptz :=
    to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits integer;
begin
  if p_key is null or p_limit < 1 or p_window_seconds < 1 then
    raise exception 'Invalid rate limit arguments' using errcode = '22023';
  end if;

  insert into public.rate_limits as r (key, window_start, hits)
  values (left(p_key, 200), v_window, 1)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning r.hits into v_hits;

  -- Occasional cleanup of old windows.
  if random() < 0.02 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_hits <= p_limit;
end;
$$;

revoke execute on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;
