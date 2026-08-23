-- Usage event tracking: powers the admin Analytics tab (daily/monthly/yearly
-- breakdowns, per-tool usage, most-active-hour). Deliberately minimal columns
-- -- event_type, which tool, and a timestamp only. No filenames, no file
-- contents, no IP address, no user identifier of any kind is ever stored
-- here, matching the "no PII in analytics" rule already established for
-- this project's GA4 setup.

create table public.usage_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  tool_slug text,
  created_at timestamptz not null default now(),
  constraint usage_events_type_valid
    check (event_type in ('tool_click', 'file_upload', 'file_conversion', 'file_download'))
);

-- Queried heavily by created_at (date-range filters) and tool_slug
-- (per-tool breakdowns) in the admin Analytics tab.
create index usage_events_created_at_idx on public.usage_events (created_at);
create index usage_events_tool_slug_idx on public.usage_events (tool_slug);

grant insert on public.usage_events to anon, authenticated;
grant select on public.usage_events to authenticated;
grant all on public.usage_events to service_role;

alter table public.usage_events enable row level security;

-- Every site visitor (anonymous, no login) can log their own usage events --
-- this is what lets the tracking helper fire from a normal, unauthenticated
-- tool page.
create policy "Anyone can log usage events"
  on public.usage_events for insert to anon, authenticated with check (true);

-- Only admins can read the raw event log (same pattern as every other
-- table in this project: contact_submissions, reviews, feedback, bug_reports).
create policy "Admins can read usage events"
  on public.usage_events for select to authenticated using (public.has_role(auth.uid(), 'admin'));
