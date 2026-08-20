import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { getCategorizedTools, isComingSoon } from "../lib/tools";
import { absoluteUrl } from "../lib/seo-constants";
import ogImagePath from "../assets/header-logo.webp?url";

export const Route = createFileRoute("/_site/tools/")({
  head: () => ({
    meta: [
      { title: "All Tools | SnapyFile" },
      {
        name: "description",
        content:
          "Browse every SnapyFile document tool: Word to PDF, PDF to Word, Excel to PDF, PDF to Excel, Merge PDF, Split PDF, and Compress PDF.",
      },
      { property: "og:title", content: "All Tools | SnapyFile" },
      {
        property: "og:description",
        content: "Every SnapyFile conversion tool in one place.",
      },
      { property: "og:url", content: absoluteUrl("/tools") },
      { property: "og:image", content: absoluteUrl(ogImagePath) },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: absoluteUrl(ogImagePath) },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/tools") }],
  }),
  component: ToolsPage,
});

function ToolsPage() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const categorized = getCategorizedTools()
    .map(({ category, tools }) => ({
      category,
      tools: q
        ? tools.filter(
            (t) => t.title.toLowerCase().includes(q) || t.cardDescription.toLowerCase().includes(q),
          )
        : tools,
    }))
    .filter(({ tools }) => tools.length > 0);
  return (
    <>
      <section className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop pt-lg pb-xl md:pt-xl">
        <div className="text-center md:text-left mb-md">
          <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg mb-xs text-on-surface">
            All Tools
          </h1>
          <p className="font-body-lg text-body-lg text-secondary">Choose a tool to get started.</p>
        </div>

        <div className="w-full max-w-[30rem] sm:max-w-[38rem] lg:max-w-[44rem] mx-auto mb-lg md:mb-xl">
          <div className="relative">
            <span
              className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-secondary pointer-events-none"
              style={{ fontSize: 22 }}
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools…"
              aria-label="Search tools"
              className="w-full h-12 pl-12 pr-4 rounded-full bg-white border border-outline-variant/40 shadow-soft font-body-md text-body-md text-on-surface placeholder:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50"
            />
          </div>
        </div>

        <div className="space-y-lg md:space-y-xl">
          {categorized.length === 0 && (
            <p className="text-center font-body-md text-body-md text-secondary py-lg">
              No tools match “{query}”.
            </p>
          )}
          {categorized.map(({ category, tools }) => (
            <div key={category.id}>
              <div className="flex items-center gap-3 mb-md">
                <span
                  className="material-symbols-outlined text-primary"
                  style={{ fontSize: 28 }}
                  aria-hidden="true"
                >
                  {category.icon}
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                  {category.name}
                </h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-gutter">
                {tools.map((tool) =>
                  isComingSoon(tool.slug) ? (
                    <div
                      key={tool.slug}
                      title="This feature is coming soon!"
                      aria-disabled="true"
                      className="relative block bg-surface-container-lowest p-3.5 sm:p-md rounded-xl border border-[#b71422] shadow-soft opacity-75 cursor-not-allowed select-none"
                    >
                      <span className="absolute top-3 right-3 rounded-full bg-slate-gray/90 text-white px-2.5 py-1 font-label-md text-[11px] leading-none font-semibold">
                        Coming Soon
                      </span>
                      <ToolCardBody tool={tool} />
                    </div>
                  ) : tool.kind === "converter" ? (
                    <Link
                      key={tool.slug}
                      to="/tools/$slug"
                      params={{ slug: tool.slug }}
                      className="group block bg-surface-container-lowest p-3.5 sm:p-md rounded-xl border border-[#b71422] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:shadow-lg shadow-soft"
                    >
                      <ToolCardBody tool={tool} />
                    </Link>
                  ) : (
                    <Link
                      key={tool.slug}
                      to="/tools/$slug"
                      params={{ slug: tool.slug }}
                      className="group block bg-surface-container-lowest p-3.5 sm:p-md rounded-xl border border-[#b71422] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:shadow-lg shadow-soft"
                    >
                      <ToolCardBody tool={tool} />
                    </Link>
                  ),
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop pb-xl">
        <div className="relative w-full h-64 md:h-80 rounded-2xl overflow-hidden bg-primary-container">
          <div className="relative z-10 flex flex-col items-center justify-center h-full text-center p-md">
            <h2 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-primary mb-sm">
              Safe. Secure. Fast.
            </h2>
            <p className="font-body-lg text-body-lg text-on-primary/80 max-w-2xl">
              File processing runs through our secure conversion service and results are never
              stored longer than needed.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

function ToolCardBody({
  tool,
}: {
  tool: { title: string; cardDescription: string; icon: string };
}) {
  return (
    <>
      <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 flex items-center justify-center rounded-lg bg-primary-fixed text-primary mb-2 sm:mb-base">
        <span className="material-symbols-outlined text-[22px] sm:text-[28px]" aria-hidden="true">
          {tool.icon}
        </span>
      </div>
      <h3 className="font-headline-md text-[16px] leading-snug sm:text-headline-md text-on-surface group-hover:text-primary transition-colors">
        {tool.title}
      </h3>
      <p className="font-body-md text-[13px] leading-snug sm:text-body-md text-secondary mt-1">
        {tool.cardDescription}
      </p>
    </>
  );
}
