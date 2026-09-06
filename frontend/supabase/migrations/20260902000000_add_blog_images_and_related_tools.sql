-- Adds cover image and related-tools support to admin-authored blog posts.

alter table public.blog_posts add column image_url text;
alter table public.blog_posts add column related_tools jsonb not null default '[]'::jsonb;

-- Public bucket: blog images need to be viewable by every site visitor,
-- unlike bug-screenshots (admin-only), so this is marked public directly
-- rather than relying only on a select policy.
insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do nothing;

create policy "Admins can upload blog images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'blog-images' and public.has_role(auth.uid(), 'admin'));

create policy "Admins can delete blog images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'blog-images' and public.has_role(auth.uid(), 'admin'));

create policy "Anyone can view blog images"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'blog-images');

notify pgrst, 'reload schema';
