import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { BLOG_POSTS, formatPostDate, getPost, type BlogPost } from "../content/blog";

export const Route = createFileRoute("/_site/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Post not found | SnapyFile Blog" }, { name: "robots", content: "noindex" }],
      };
    }
    const { post } = loaderData;
    return {
      meta: [
        { title: `${post.title} | SnapyFile Blog` },
        { name: "description", content: post.description },
        { property: "og:type", content: "article" },
        { property: "og:title", content: post.title },
        { property: "og:description", content: post.description },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `/blog/${post.slug}` }],
    };
  },
  notFoundComponent: PostNotFound,
  component: BlogPostPage,
});

function PostNotFound() {
  return (
    <div className="max-w-3xl mx-auto w-full px-margin-mobile md:px-margin-desktop py-xl text-center">
      <h1 className="font-headline-lg text-headline-lg text-navy mb-sm">Post not found</h1>
      <p className="font-body-md text-body-md text-slate-gray mb-lg">
        That article doesn't exist, it may have been renamed.
      </p>
      <Link
        to="/blog"
        className="inline-flex items-center gap-2 bg-coral hover:bg-coral-hover text-white px-6 py-3 rounded-full font-label-md text-label-md font-semibold transition-all"
      >
        Back to the blog
      </Link>
    </div>
  );
}

function BlogPostPage() {
  const { post } = Route.useLoaderData() as { post: BlogPost };
  const more = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <article className="max-w-3xl mx-auto w-full px-margin-mobile md:px-margin-desktop py-lg">
      <nav className="mb-md">
        <Link
          to="/blog"
          className="inline-flex items-center gap-xs text-slate-gray hover:text-coral transition-colors font-label-md text-label-md"
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
            arrow_back
          </span>
          All articles
        </Link>
      </nav>

      <header className="mb-lg">
        <p className="font-label-sm text-label-sm uppercase tracking-wide text-coral font-semibold mb-2">
          {post.category}
        </p>
        <h1 className="font-headline-lg text-headline-lg text-navy mb-sm break-words">
          {post.title}
        </h1>
        <p className="font-label-sm text-label-sm text-slate-gray">
          {formatPostDate(post.date)} · {post.readingTime}
        </p>
      </header>

      <div className="space-y-lg">
        {post.body.map((section, i) => (
          <section key={i}>
            {section.heading && (
              <h2 className="font-headline-md text-headline-md text-navy mb-xs">
                {section.heading}
              </h2>
            )}
            {section.paragraphs.map((p, j) => (
              <p key={j} className="font-body-md text-body-md text-slate-gray leading-relaxed mb-3">
                {p}
              </p>
            ))}
            {section.bullets && (
              <ul className="list-disc pl-6 space-y-1.5 font-body-md text-body-md text-slate-gray">
                {section.bullets.map((b, j) => (
                  <li key={j}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <div className="mt-xl pt-lg border-t border-cool-gray">
        <h2 className="font-headline-md text-headline-md text-navy mb-md">Keep reading</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {more.map((p) => (
            <li key={p.slug}>
              <Link
                to="/blog/$slug"
                params={{ slug: p.slug }}
                className="block h-full bg-white border border-cool-gray rounded-xl p-md hover:border-coral/40 hover:shadow-md transition-all"
              >
                <span className="block font-label-md text-label-md font-semibold text-navy mb-1">
                  {p.title}
                </span>
                <span className="block font-label-sm text-label-sm text-slate-gray">
                  {p.readingTime}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
