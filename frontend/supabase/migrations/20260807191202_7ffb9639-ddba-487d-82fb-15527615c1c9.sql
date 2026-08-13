create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;

alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

create policy "Users can read their own roles"
  on public.user_roles for select to authenticated
  using (auth.uid() = user_id);

create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant insert on public.contact_submissions to anon, authenticated;
grant select, update, delete on public.contact_submissions to authenticated;
grant all on public.contact_submissions to service_role;

alter table public.contact_submissions enable row level security;

create policy "Anyone can submit contact messages"
  on public.contact_submissions for insert to anon, authenticated with check (true);
create policy "Admins can read contact messages"
  on public.contact_submissions for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update contact messages"
  on public.contact_submissions for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete contact messages"
  on public.contact_submissions for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create trigger update_contact_submissions_updated_at
  before update on public.contact_submissions
  for each row execute function public.update_updated_at_column();

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rating smallint not null,
  text text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_rating_range check (rating between 1 and 5),
  constraint reviews_status_valid check (status in ('pending','approved','rejected'))
);

grant insert, select on public.reviews to anon, authenticated;
grant update, delete on public.reviews to authenticated;
grant all on public.reviews to service_role;

alter table public.reviews enable row level security;

create policy "Anyone can submit reviews"
  on public.reviews for insert to anon, authenticated with check (status = 'pending');
create policy "Anyone can read approved reviews"
  on public.reviews for select to anon, authenticated using (status = 'approved');
create policy "Admins can read all reviews"
  on public.reviews for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update reviews"
  on public.reviews for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete reviews"
  on public.reviews for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create trigger update_reviews_updated_at
  before update on public.reviews
  for each row execute function public.update_updated_at_column();

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  rating smallint not null,
  comment text,
  tool text,
  created_at timestamptz not null default now(),
  constraint feedback_rating_range check (rating between 1 and 5)
);

grant insert on public.feedback to anon, authenticated;
grant select, update, delete on public.feedback to authenticated;
grant all on public.feedback to service_role;

alter table public.feedback enable row level security;

create policy "Anyone can submit feedback"
  on public.feedback for insert to anon, authenticated with check (true);
create policy "Admins can read feedback"
  on public.feedback for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete feedback"
  on public.feedback for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create table public.bug_reports (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  title text not null,
  description text not null,
  screenshot_url text,
  device text,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bug_reports_status_valid check (status in ('open','resolved'))
);

grant insert on public.bug_reports to anon, authenticated;
grant select, update, delete on public.bug_reports to authenticated;
grant all on public.bug_reports to service_role;

alter table public.bug_reports enable row level security;

create policy "Anyone can submit bug reports"
  on public.bug_reports for insert to anon, authenticated with check (true);
create policy "Admins can read bug reports"
  on public.bug_reports for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update bug reports"
  on public.bug_reports for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete bug reports"
  on public.bug_reports for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create trigger update_bug_reports_updated_at
  before update on public.bug_reports
  for each row execute function public.update_updated_at_column();

create policy "Anyone can upload bug screenshots"
  on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'bug-screenshots');

create policy "Admins can read bug screenshots"
  on storage.objects for select to authenticated
  using (bucket_id = 'bug-screenshots' and public.has_role(auth.uid(), 'admin'));