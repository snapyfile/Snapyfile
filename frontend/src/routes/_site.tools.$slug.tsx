import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ToolConverter } from "../components/ToolConverter";
import { getTool } from "../lib/tools";
import { hasToolSeo, toolHead } from "../lib/tool-seo";


export const Route = createFileRoute("/_site/tools/$slug")({
  loader: ({ params }) => {
    const tool = getTool(params.slug);
    if (!tool) throw notFound();
    return { tool };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Tool not found | SnapyFile" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const seoHead = toolHead(params.slug);
    if (hasToolSeo(params.slug)) return seoHead;
    const { tool } = loaderData;
    return {
      meta: [
        { title: `${tool.title} | SnapyFile` },
        { name: "description", content: tool.description },
        { property: "og:title", content: `${tool.title} | SnapyFile` },
        { property: "og:description", content: tool.description },
      ],
      links: [{ rel: "canonical", href: `/tools/${params.slug}` }],
    };
  },

  component: ToolPage,
  notFoundComponent: () => (
    <div className="max-w-3xl mx-auto px-margin-mobile md:px-margin-desktop py-xl text-center">
      <h1 className="font-headline-lg text-headline-lg mb-xs">Tool not found</h1>
      <p className="text-body-md text-on-surface-variant mb-md">
        We couldn't find that tool. Try one from the tools list.
      </p>
      <Link
        to="/tools"
        className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-label-md font-bold text-on-primary"
      >
        See all tools
      </Link>
    </div>
  ),
});

function ToolPage() {
  const { tool } = Route.useLoaderData();

  return (
    <div className="max-w-7xl mx-auto w-full px-margin-mobile md:px-margin-desktop py-lg">
      <nav className="mb-md">
        <Link
          to="/tools"
          className="inline-flex items-center gap-xs text-slate-gray hover:text-coral transition-colors font-label-md text-label-md"
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
            arrow_back
          </span>
          Back to all tools
        </Link>
      </nav>

      <header className="text-center mb-lg max-w-2xl mx-auto">
        <h1 className="font-headline-lg text-headline-lg text-navy mb-2">
          {tool.title}
        </h1>
        <p className="font-body-lg text-body-lg text-slate-gray">
          {tool.description}
        </p>
      </header>

      <ToolConverter tool={tool} />

      <section className="mt-xl max-w-2xl mx-auto border-t border-outline-variant pt-xl">
        <h2 className="font-headline-md text-headline-md text-navy mb-md">Frequently asked questions</h2>
        <div className="space-y-md">
          <details className="group bg-white rounded-lg border border-cool-gray">
            <summary className="flex justify-between items-center p-md cursor-pointer list-none font-label-md text-label-md">
              Is my file stored?
              <span className="material-symbols-outlined transition-transform group-open:rotate-180">
                expand_more
              </span>
            </summary>
            <div className="px-md pb-md text-slate-gray font-body-md">
              No. Files are sent securely to our conversion service, converted, and returned to you, nothing is retained after your download.
            </div>
          </details>
          <details className="group bg-white rounded-lg border border-cool-gray">
            <summary className="flex justify-between items-center p-md cursor-pointer list-none font-label-md text-label-md">
              What kind of files can I upload?
              <span className="material-symbols-outlined transition-transform group-open:rotate-180">
                expand_more
              </span>
            </summary>
            <div className="px-md pb-md text-slate-gray font-body-md">
              Everyday documents and images work great. Very large files may take longer or fail to process, if that happens, try splitting or compressing the file first.
            </div>
          </details>

          <details className="group bg-white rounded-lg border border-cool-gray">
            <summary className="flex justify-between items-center p-md cursor-pointer list-none font-label-md text-label-md">
              Why does the first conversion feel slow?
              <span className="material-symbols-outlined transition-transform group-open:rotate-180">
                expand_more
              </span>
            </summary>
            <div className="px-md pb-md text-slate-gray font-body-md">
              Our conversion service scales down when idle, so the very first request in a while can take up to a minute. Subsequent conversions are much faster.
            </div>
          </details>
        </div>
      </section>
    </div>
  );
}
