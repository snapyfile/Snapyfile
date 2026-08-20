/**
 * Single source of truth for the site's canonical origin. Canonical tags,
 * og:url, og:image, and JSON-LD "item"/"url" fields all require FULLY
 * QUALIFIED absolute URLs per the Open Graph protocol and Google's own
 * canonical-URL guidance -- a bare path like "/tools/merge-pdf" is
 * technically invalid there, even though it looks harmless in a browser
 * (browsers resolve relative hrefs fine; crawlers and social-share
 * scrapers evaluating canonical/og:url in isolation do not).
 *
 * If the production domain ever changes, update it here only -- every
 * page's head() pulls from this one constant via absoluteUrl().
 */
export const SITE_URL = "https://snapyfile.com";

/** Turn a site-relative path ("/tools/merge-pdf") into a fully qualified
 * absolute URL. Already-absolute URLs are returned unchanged, so this is
 * safe to call on values that might already be absolute. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
