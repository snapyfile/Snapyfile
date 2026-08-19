-- Defensive re-apply in case the original blog_posts migration was run
-- manually and the public read policy or grants didn't take, and to force
-- PostgREST to pick up the table if its schema cache was stale (the
-- "Could not find the table 'public.blog_posts' in the schema cache" error).

grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;
grant all on public.blog_posts to service_role;

alter table public.blog_posts enable row level security;

drop policy if exists "Anyone can read blog posts" on public.blog_posts;
create policy "Anyone can read blog posts"
  on public.blog_posts for select to anon, authenticated using (true);

drop policy if exists "Admins can insert blog posts" on public.blog_posts;
create policy "Admins can insert blog posts"
  on public.blog_posts for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins can update blog posts" on public.blog_posts;
create policy "Admins can update blog posts"
  on public.blog_posts for update to authenticated using (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins can delete blog posts" on public.blog_posts;
create policy "Admins can delete blog posts"
  on public.blog_posts for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

-- Force PostgREST to reload its schema cache immediately rather than
-- waiting for its next automatic refresh.
notify pgrst, 'reload schema';
