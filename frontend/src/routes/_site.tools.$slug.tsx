import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ToolConverter } from "../components/ToolConverter";
import { getTool } from "../lib/tools";
import { hasToolSeo, toolHead } from "../lib/tool-seo";
import { absoluteUrl } from "../lib/seo-constants";

export const Route = createFileRoute("/_site/tools/$slug")({
  loader: ({ params }) => {
    const tool = getTool(params.slug);
    if (!tool) throw notFound();
    return { tool };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Tool not found | SnapyFile" }, { name: "robots", content: "noindex" }],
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
        { property: "og:url", content: absoluteUrl(`/tools/${params.slug}`) },
      ],
      links: [{ rel: "canonical", href: absoluteUrl(`/tools/${params.slug}`) }],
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
          <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
            arrow_back
          </span>
          Back to all tools
        </Link>
      </nav>

      <header className="text-center mb-lg max-w-2xl mx-auto">
        <h1 className="font-headline-lg text-headline-lg text-navy mb-2">{tool.title}</h1>
        <p className="font-body-lg text-body-lg text-slate-gray">{tool.description}</p>
      </header>

      <ToolConverter tool={tool} />
    </div>
  );
}
