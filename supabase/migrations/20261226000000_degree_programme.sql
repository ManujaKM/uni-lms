-- Degree programme (e.g. "Software Engineering"): required for students in the app
-- (sign-up, complete-profile, profile edit). Nullable here so existing accounts keep
-- working; the app sends them to /complete-profile until they add it.

alter table public.profiles
  add column degree_programme text;

alter table public.profiles
  add constraint profiles_degree_programme_length
    check (degree_programme is null or char_length(degree_programme) between 2 and 100);

-- Copy it from sign-up metadata like the other profile fields.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, university, degree_programme)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')), ''),
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'university'), ''),
    -- Bad values are dropped rather than failing the sign-up; the app then asks again.
    case when char_length(trim(new.raw_user_meta_data ->> 'degree_programme')) between 2 and 100
         then trim(new.raw_user_meta_data ->> 'degree_programme') end
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
