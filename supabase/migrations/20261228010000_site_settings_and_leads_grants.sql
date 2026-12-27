-- Table privileges for 20261228000000_site_settings_and_leads.sql (this project
-- grants per table; RLS policies then decide which rows each role sees).

grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
grant all on public.site_settings to service_role;

-- Leads: admins read/delete (RLS checks is_admin()); inserts come only from the
-- server with the service role, so anon/authenticated get no insert grant.
grant select, delete on public.leads to authenticated;
grant all on public.leads to service_role;
