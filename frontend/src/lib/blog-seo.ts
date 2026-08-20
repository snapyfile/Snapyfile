import type { BlogPost } from "../content/blog";
import ogImagePath from "../assets/header-logo.webp?url";
import { SITE_URL, absoluteUrl } from "./seo-constants";

/**
 * Head metadata (title, description, canonical, OG/Twitter, JSON-LD) for a
 * blog article. Mirrors the existing toolHead() pattern in tool-seo.ts --
 * same OG image reuse (there's no per-article featured-image system, and
 * building one is out of scope here), same @graph structure, swapping
 * SoftwareApplication for Article/BlogPosting and keeping FAQPage +
 * BreadcrumbList so the pattern stays consistent across the site.
 *
 * Note on FAQPage: Google retired FAQ rich results entirely as of May 2026,
 * so this no longer produces extra SERP space -- it's included purely
 * because valid FAQ markup doesn't hurt anything and keeps this helper
 * consistent with the tool-page pattern, not because it earns a ranking
 * benefit anymore.
 */
export function blogHead(post: BlogPost) {
  const path = `/blog/${post.slug}`;
  const url = absoluteUrl(path);
  const ogImage = absoluteUrl(ogImagePath);
  const title = `${post.title} | SnapyFile Blog`;
  const description = post.description;

  const faqs = post.faqs ?? [];

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: post.title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: url },
      { property: "og:image", content: ogImage },
      { property: "article:published_time", content: post.date },
      ...(post.updatedDate
        ? [{ property: "article:modified_time", content: post.updatedDate }]
        : []),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: ogImage },
      { name: "twitter:title", content: post.title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              headline: post.title,
              description,
              datePublished: post.date,
              dateModified: post.updatedDate ?? post.date,
              url,
              image: ogImage,
              publisher: { "@type": "Organization", name: "SnapyFile" },
              author: { "@type": "Organization", name: "SnapyFile" },
            },
            ...(faqs.length > 0
              ? [
                  {
                    "@type": "FAQPage",
                    mainEntity: faqs.map((f) => ({
                      "@type": "Question",
                      name: f.q,
                      acceptedAnswer: { "@type": "Answer", text: f.a },
                    })),
                  },
                ]
              : []),
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
                { "@type": "ListItem", position: 3, name: post.title, item: url },
              ],
            },
          ],
        }),
      },
    ],
  };
}

/**
 * Picks related posts by shared category first (genuine relevance), falling
 * back to any other post only if there aren't enough in-category matches --
 * replaces the old "just take any 2 other posts" logic, which stops making
 * sense once the blog has 50 posts instead of 6.
 */
export function getRelatedPosts(allPosts: BlogPost[], current: BlogPost, count = 3): BlogPost[] {
  const sameCategory = allPosts.filter(
    (p) => p.slug !== current.slug && p.category === current.category,
  );
  const others = allPosts.filter((p) => p.slug !== current.slug && p.category !== current.category);
  return [...sameCategory, ...others].slice(0, count);
}
