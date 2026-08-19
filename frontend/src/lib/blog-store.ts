/**
 * Blog posts come from two places: the hand-written articles in
 * `content/blog.ts`, and posts an admin publishes through the admin
 * dashboard (stored in Supabase). This module merges both into the same
 * `BlogPost` shape so the blog index/detail pages don't need to care where
 * a given post came from.
 */

import { supabase } from "@/integrations/supabase/client";
import { BLOG_POSTS, type BlogPost } from "../content/blog";

export type DbBlogPost = {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  reading_time: string;
  content: string;
  created_at: string;
  updated_at: string;
};

function isBrowser() {
  return typeof window !== "undefined";
}

/** Admin-authored posts are written as plain text; blank lines separate paragraphs. */
function toBlogPost(row: DbBlogPost): BlogPost {
  const paragraphs = row.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    slug: row.slug,
    title: row.title,
    description: row.description,
    date: row.created_at.slice(0, 10),
    updatedDate: row.updated_at.slice(0, 10),
    readingTime: row.reading_time,
    category: row.category,
    icon: row.icon || "article",
    body: [{ paragraphs: paragraphs.length > 0 ? paragraphs : [row.content.trim()] }],
  };
}

async function fetchDbPosts(): Promise<BlogPost[]> {
  try {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      // Previously swallowed silently, which made "posts aren't showing up"
      // impossible to diagnose (RLS blocks and a stale PostgREST schema
      // cache both fail this way without throwing). Always log it now.
      if (isBrowser()) console.error("Failed to load blog posts from database:", error);
      return [];
    }
    if (!data) return [];
    return (data as DbBlogPost[]).map(toBlogPost);
  } catch (err) {
    if (isBrowser()) console.error("Failed to load blog posts:", err);
    return [];
  }
}

/** All posts (static + admin-authored), newest first. Safe to call on the server or client. */
export async function getAllPosts(): Promise<BlogPost[]> {
  const dbPosts = await fetchDbPosts();
  const bySlug = new Map<string, BlogPost>();
  // DB posts take priority if a slug were ever reused.
  for (const p of BLOG_POSTS) bySlug.set(p.slug, p);
  for (const p of dbPosts) bySlug.set(p.slug, p);
  return [...bySlug.values()].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const staticPost = BLOG_POSTS.find((p) => p.slug === slug);
  if (staticPost) return staticPost;

  try {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error) {
      if (isBrowser()) console.error("Failed to load blog post from database:", error);
      return null;
    }
    if (!data) return null;
    return toBlogPost(data as DbBlogPost);
  } catch (err) {
    if (isBrowser()) console.error("Failed to load blog post:", err);
    return null;
  }
}
