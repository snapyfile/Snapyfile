import { Link } from "@tanstack/react-router";
import { ALL_TOOLS, TOOL_CATEGORIES, isComingSoon } from "../lib/tools";

const BY_SLUG = new Map(ALL_TOOLS.map((t) => [t.slug, t]));

const FALLBACK = [
  "merge-pdf",
  "compress-pdf",
  "pdf-to-word",
  "split-pdf",
  "word-to-pdf",
  "image-to-pdf",
];

/** Sibling tools from the same task category, topped up with popular tools. */
function getRelatedSlugs(slug: string, count = 6): string[] {
  const category = TOOL_CATEGORIES.find((c) => c.slugs.includes(slug));
  const picks: string[] = [];
  const push = (s: string) => {
    if (s !== slug && !picks.includes(s) && BY_SLUG.has(s) && !isComingSoon(s)) picks.push(s);
  };
  category?.slugs.forEach(push);
  FALLBACK.forEach(push);
  return picks.slice(0, count);
}

/** "Related Tools" links rendered at the bottom of every tool page. */
export function RelatedTools({ slug }: { slug: string }) {
  const related = getRelatedSlugs(slug);
  if (related.length < 2) return null;

  return (
    <section className="max-w-7xl mx-auto w-full px-margin-mobile md:px-margin-desktop pb-xl">
      <div className="max-w-3xl mx-auto w-full border-t border-cool-gray/60 pt-lg">
        <h2 className="font-headline-lg text-headline-lg text-navy font-bold mb-sm">
          Related tools
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {related.map((s) => {
            const tool = BY_SLUG.get(s)!;
            return (
              <Link
                key={s}
                to="/tools/$slug"
                params={{ slug: s }}
                className="group block bg-surface-container-lowest p-3.5 sm:p-md rounded-xl border border-[#b71422] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:shadow-lg shadow-soft"
              >
                <span
                  className="material-symbols-outlined text-coral"
                  style={{ fontSize: 22 }}
                  aria-hidden="true"
                >
                  {tool.icon}
                </span>
                <h3 className="mt-1 font-label-md text-label-md font-semibold text-navy group-hover:text-coral transition-colors">
                  {tool.title}
                </h3>
                <p className="font-body-sm text-body-sm text-slate-gray line-clamp-2">
                  {tool.cardDescription}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
