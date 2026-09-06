import { Link } from "@tanstack/react-router";
import { BLOG_POSTS } from "../content/blog";

/** Posts whose primaryTool points at this tool slug, most recent first.
 * Closes the other half of the internal-linking loop RelatedTools.tsx
 * already handles (tool -> tool): this is blog -> tool's reverse,
 * tool -> blog, using the exact same primaryTool data the blog content
 * already carries, so no new content is required for this to work. Only
 * ~16 of 29 tools currently have any post linking to them (audited
 * against the live content on 2026-08-29), so this intentionally returns
 * null on tools with no matching post rather than forcing an empty or
 * generic section - closing that content gap is a separate, later step. */
function getRelatedPosts(toolSlug: string, count = 3) {
  return BLOG_POSTS.filter((p) => p.primaryTool?.slug === toolSlug)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, count);
}

/** "From the blog" links rendered at the bottom of a tool page, when
 * relevant posts exist. Mirrors RelatedTools.tsx's layout/spacing so the
 * two sections read as one consistent pattern when both appear. */
export function RelatedArticles({ slug }: { slug: string }) {
  const posts = getRelatedPosts(slug);
  if (posts.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto w-full px-margin-mobile md:px-margin-desktop pb-xl">
      <div className="max-w-3xl mx-auto w-full border-t border-cool-gray/60 pt-lg">
        <h2 className="font-headline-lg text-headline-lg text-navy font-bold mb-sm">
          From the blog
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {posts.map((post) => (
            <Link
              key={post.slug}
              to="/blog/$slug"
              params={{ slug: post.slug }}
              className="group block bg-surface-container-lowest p-3.5 sm:p-md rounded-xl border border-[#b71422] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:shadow-lg shadow-soft"
            >
              <span
                className="material-symbols-outlined text-coral"
                style={{ fontSize: 22 }}
                aria-hidden="true"
              >
                {post.icon}
              </span>
              <h3 className="mt-1 font-label-md text-label-md font-semibold text-navy group-hover:text-coral transition-colors">
                {post.title}
              </h3>
              <p className="font-body-sm text-body-sm text-slate-gray line-clamp-2">
                {post.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
