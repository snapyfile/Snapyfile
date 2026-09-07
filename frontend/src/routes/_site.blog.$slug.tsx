import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { formatPostDate, type BlogPost } from "../content/blog";
import { blogHead, getRelatedPosts } from "../lib/blog-seo";
import { getAllPosts, getPostBySlug } from "../lib/blog-store";
import { tokenizeInline } from "../lib/blog-markup";

export const Route = createFileRoute("/_site/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getPostBySlug(params.slug);
    if (!post) throw notFound();
    const allPosts = await getAllPosts();
    return { post, allPosts };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Post not found | SnapyFile Blog" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    return blogHead(loaderData.post);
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

/** Renders paragraph text, turning {{tool:slug|Label}} markers into real
 * internal links, and bold/italic/underline markup into styled spans. */
function ParagraphText({ text }: { text: string }) {
  const tokens = tokenizeInline(text);
  return (
    <>
      {tokens.map((token, i) => {
        switch (token.type) {
          case "tool":
            return (
              <Link
                key={i}
                to="/tools/$slug"
                params={{ slug: token.slug }}
                className="text-coral font-semibold hover:text-coral-hover underline underline-offset-2"
              >
                {token.label}
              </Link>
            );
          case "bold":
            return (
              <strong key={i} className="font-semibold text-navy">
                {token.text}
              </strong>
            );
          case "italic":
            return (
              <em key={i} className="italic">
                {token.text}
              </em>
            );
          case "underline":
            return (
              <span key={i} className="underline underline-offset-2">
                {token.text}
              </span>
            );
          default:
            return <span key={i}>{token.text}</span>;
        }
      })}
    </>
  );
}

function BlogPostPage() {
  const { post, allPosts } = Route.useLoaderData() as { post: BlogPost; allPosts: BlogPost[] };
  const more = getRelatedPosts(allPosts, post, 3);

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

      {post.imageUrl && (
        <div className="mb-lg rounded-xl overflow-hidden bg-light-gray aspect-[16/9]">
          <img
            src={post.imageUrl}
            alt={post.title}
            width={1200}
            height={675}
            className="w-full h-full object-cover"
            loading="eager"
          />
        </div>
      )}

      <div className="space-y-lg">
        {post.body.map((section, i) => (
          <section key={i}>
            {section.heading &&
              (section.headingSize === "sm" ? (
                <h3 className="font-body-lg text-body-lg font-bold text-navy mb-xs">
                  {section.heading}
                </h3>
              ) : (
                <h2 className="font-headline-md text-headline-md text-navy mb-xs">
                  {section.heading}
                </h2>
              ))}
            {section.paragraphs.map((p, j) => (
              <p key={j} className="font-body-md text-body-md text-slate-gray leading-relaxed mb-3">
                <ParagraphText text={p} />
              </p>
            ))}
            {section.bullets && (
              <ul className="list-disc pl-6 space-y-1.5 font-body-md text-body-md text-slate-gray">
                {section.bullets.map((b, j) => (
                  <li key={j}>
                    <ParagraphText text={b} />
                  </li>
                ))}
              </ul>
            )}
            {section.table && (
              <div className="overflow-x-auto rounded-xl border border-cool-gray">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-gray">
                    <tr>
                      {section.table.headers.map((h, k) => (
                        <th
                          key={k}
                          className="px-4 py-2.5 font-label-md text-label-md font-semibold text-navy border-b border-cool-gray whitespace-nowrap"
                        >
                          <ParagraphText text={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row, ri) => (
                      <tr key={ri} className="border-b border-cool-gray last:border-0">
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className="px-4 py-2.5 font-body-md text-body-md text-slate-gray align-top"
                          >
                            <ParagraphText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
      </div>

      {post.primaryTool && (
        <div className="mt-xl bg-navy rounded-xl p-lg text-center">
          <p className="font-body-md text-body-md text-white/80 mb-3">Ready to try it yourself?</p>
          <Link
            to="/tools/$slug"
            params={{ slug: post.primaryTool.slug }}
            className="inline-flex items-center gap-2 bg-coral hover:bg-coral-hover text-white px-6 py-3 rounded-full font-label-md text-label-md font-semibold transition-all"
          >
            {post.primaryTool.label}
          </Link>
        </div>
      )}

      {post.relatedTools && post.relatedTools.length > 0 && (
        <div className="mt-xl pt-lg border-t border-cool-gray">
          <h2 className="font-headline-md text-headline-md text-navy mb-md">Related tools</h2>
          <ul className="flex flex-wrap gap-2">
            {post.relatedTools.map((t) => (
              <li key={t.slug}>
                <Link
                  to="/tools/$slug"
                  params={{ slug: t.slug }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-cool-gray text-navy hover:border-coral hover:text-coral transition-colors font-label-md text-label-md font-semibold"
                >
                  {t.label}
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 16 }}
                    aria-hidden="true"
                  >
                    arrow_outward
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {post.faqs && post.faqs.length > 0 && (
        <div className="mt-xl pt-lg border-t border-cool-gray">
          <h2 className="font-headline-md text-headline-md text-navy mb-md">
            Frequently asked questions
          </h2>
          <div className="space-y-md">
            {post.faqs.map((f, i) => (
              <div key={i}>
                <h3 className="font-label-md text-label-md font-semibold text-navy mb-1">{f.q}</h3>
                <p className="font-body-md text-body-md text-slate-gray leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      )}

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
