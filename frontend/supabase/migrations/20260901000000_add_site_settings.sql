-- Minimal, real site settings: only two options, both actually wired to
-- real behavior (not decorative). See admin SettingsTab for the UI.
--
-- 1) require_review_approval: when true (default), a new public review
--    submission starts as "pending" (needs admin approval, as today).
--    When false, it's auto-approved. Enforced with a BEFORE INSERT
--    trigger on reviews -- not just client-side logic -- so it can't be
--    bypassed by a crafted request straight to the reviews insert
--    endpoint, only by whatever a compromised service_role could already do.
--
-- 2) maintenance_mode / maintenance_message: when maintenance_mode is
--    true, the public site shows a banner with maintenance_message.
--    Read directly by the public site layout.

create table public.site_settings (
  id uuid primary key default gen_random_uuid(),
  require_review_approval boolean not null default true,
  maintenance_mode boolean not null default false,
  maintenance_message text not null default 'SnapyFile is undergoing scheduled maintenance. Some tools may be temporarily unavailable.',
  updated_at timestamptz not null default now(),
  -- Singleton table: only one row should ever exist. A generated column
  -- that's always the same value, with a unique constraint on it, is a
  -- standard Postgres trick to enforce "at most one row" at the DB level.
  singleton boolean generated always as (true) stored unique
);

insert into public.site_settings default values;

grant select on public.site_settings to anon, authenticated;
grant update on public.site_settings to authenticated;

alter table public.site_settings enable row level security;

create policy "Anyone can read site settings"
  on public.site_settings for select to anon, authenticated using (true);

create policy "Admins can update site settings"
  on public.site_settings for update to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

create trigger update_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.update_updated_at_column();

-- Enforce require_review_approval server-side regardless of what status
-- the client sends on insert.
create or replace function public.apply_review_default_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  require_approval boolean;
begin
  select s.require_review_approval into require_approval from public.site_settings s limit 1;
  if coalesce(require_approval, true) then
    new.status := 'pending';
  else
    new.status := 'approved';
  end if;
  return new;
end;
$$;

create trigger reviews_apply_default_status
  before insert on public.reviews
  for each row execute function public.apply_review_default_status();
