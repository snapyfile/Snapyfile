create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  category text not null default 'Guides',
  icon text not null default 'article',
  reading_time text not null default '3 min read',
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blog_posts_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;
grant all on public.blog_posts to service_role;

alter table public.blog_posts enable row level security;

create policy "Anyone can read blog posts"
  on public.blog_posts for select to anon, authenticated using (true);
create policy "Admins can insert blog posts"
  on public.blog_posts for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update blog posts"
  on public.blog_posts for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete blog posts"
  on public.blog_posts for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create trigger update_blog_posts_updated_at
  before update on public.blog_posts
  for each row execute function public.update_updated_at_column();
