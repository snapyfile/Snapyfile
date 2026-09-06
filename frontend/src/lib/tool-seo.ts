import { SEO_META } from "../content/seo/meta";
import ogImagePath from "../assets/header-logo.webp?url";
import { SITE_URL, absoluteUrl } from "./seo-constants";

export function hasToolSeo(slug: string): boolean {
  return slug in SEO_META;
}

function toolPath(slug: string) {
  return `/tools/${slug}`;
}

/**
 * Head metadata (title, description, canonical, OG/Twitter, JSON-LD) for a tool page.
 * Uses the lightweight SEO_META map so route head() doesn't pull the full content bundle.
 */
export function toolHead(slug: string) {
  const seo = SEO_META[slug];
  if (!seo) return { meta: [{ title: "SnapyFile" }] };

  const path = seo.path ?? toolPath(slug);
  const url = absoluteUrl(path);
  const ogImage = absoluteUrl(ogImagePath);
  const title = seo.seoTitle;
  const description = seo.metaDescription;

  const meta = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: url },
    { property: "og:image", content: ogImage },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:image", content: ogImage },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];

  // Not-yet-launched tool pages: keep the page itself reachable (helpful
  // for direct visitors/internal links), but tell search engines not to
  // index it, and skip the SoftwareApplication node below - claiming a
  // working $0 offer for a feature that doesn't function yet is
  // misleading structured data. The FAQ content stays: it already states
  // plainly the feature isn't live, so it's genuinely informative rather
  // than misleading.
  if (seo.comingSoon) {
    meta.push({ name: "robots", content: "noindex, follow" });
  }

  const graph: Record<string, unknown>[] = [];
  if (!seo.comingSoon) {
    graph.push({
      "@type": "SoftwareApplication",
      name: title.split(" | ")[0].trim(),
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      url,
      description,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@type": "Organization", name: "SnapyFile" },
    });
  }
  graph.push({
    "@type": "FAQPage",
    mainEntity: seo.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  });
  graph.push({
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Tools", item: absoluteUrl("/tools") },
      {
        "@type": "ListItem",
        position: 3,
        name: seo.seoTitle.split(" | ")[0].trim(),
        item: url,
      },
    ],
  });

  return {
    meta,
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": graph,
        }),
      },
    ],
  };
}
