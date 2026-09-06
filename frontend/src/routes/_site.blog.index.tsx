import { Link, createFileRoute } from "@tanstack/react-router";
import { formatPostDate } from "../content/blog";
import { getAllPosts } from "../lib/blog-store";
import { absoluteUrl } from "../lib/seo-constants";
import ogImagePath from "../assets/header-logo.webp?url";

/** Subtle abstract brand pattern behind each blog card. */
const CARD_PATTERN: React.CSSProperties = {
  backgroundImage:
    "radial-gradient(circle at 1px 1px, rgba(250,71,71,0.18) 1px, transparent 0), linear-gradient(135deg, rgba(250,71,71,0.05) 0%, rgba(7,15,42,0.03) 100%)",
  backgroundSize: "18px 18px, 100% 100%",
};

export const Route = createFileRoute("/_site/blog/")({
  loader: async () => ({ posts: await getAllPosts() }),
  head: () => ({
    meta: [
      { title: "SnapyFile Blog | Guides for working with PDFs and documents" },
      {
        name: "description",
        content:
          "Practical guides on merging, compressing, converting and protecting PDFs, written by the team behind SnapyFile's free file tools.",
      },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "SnapyFile Blog | Guides for working with PDFs" },
      {
        property: "og:description",
        content: "Practical, no-fluff guides on merging, compressing and protecting PDF files.",
      },
      { property: "og:url", content: absoluteUrl("/blog") },
      { property: "og:image", content: absoluteUrl(ogImagePath) },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: absoluteUrl(ogImagePath) },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/blog") }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const { posts } = Route.useLoaderData();

  return (
    <div className="relative isolate">
      <div className="max-w-5xl mx-auto w-full px-margin-mobile md:px-margin-desktop py-lg md:py-xl">
        <header className="text-center max-w-2xl mx-auto mb-lg">
          <p className="font-headline-lg text-headline-lg font-bold uppercase tracking-wide text-coral mb-2">
            SnapyFile Blog
          </p>
          <h1 className="font-display-lg-mobile md:font-headline-lg text-display-lg-mobile md:text-headline-lg text-navy mb-sm">
            Guides for getting more out of your files
          </h1>
          <p className="font-body-lg text-body-lg text-slate-gray">
            Short, practical walkthroughs on merging, compressing, converting and protecting
            documents, written by the people who build the tools.
          </p>
        </header>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-md">
          {posts.map((post) => (
            <li key={post.slug} className="h-full">
              <Link
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="group relative isolate overflow-hidden h-full flex flex-col bg-white border border-outline-variant/20 rounded-xl p-md shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 opacity-[0.55]"
                  style={CARD_PATTERN}
                />
                {post.imageUrl && (
                  <div className="-mx-md -mt-md mb-3 aspect-[16/9] overflow-hidden bg-light-gray">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      width={400}
                      height={225}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="material-symbols-outlined text-coral"
                    style={{ fontSize: 22 }}
                    aria-hidden="true"
                  >
                    {post.icon}
                  </span>
                  <span className="font-label-sm text-label-sm text-slate-gray uppercase tracking-wide">
                    {post.category}
                  </span>
                </div>
                <h2 className="font-headline-md text-[17px] leading-snug sm:text-headline-md font-bold text-navy mb-2 group-hover:text-coral transition-colors">
                  {post.title}
                </h2>
                <p className="font-body-md text-[14px] sm:text-body-md text-slate-gray leading-relaxed">
                  {post.description}
                </p>
                <div className="mt-auto pt-md flex items-center justify-between gap-2">
                  <p className="font-label-sm text-label-sm text-slate-gray">
                    {formatPostDate(post.date)} · {post.readingTime}
                  </p>
                  <span className="inline-flex items-center gap-1 font-label-sm text-label-sm font-semibold text-coral group-hover:text-coral-hover transition-colors">
                    Read More
                    <span
                      className="material-symbols-outlined"
                      style={{ fontSize: 16 }}
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
