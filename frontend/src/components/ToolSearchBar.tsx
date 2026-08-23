import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ALL_TOOLS, isComingSoon } from "../lib/tools";

/**
 * Homepage tools search, prominent, rounded, with a clear icon, focus ring
 * and an inline results panel that links straight to each tool page.
 */
export function ToolSearchBar() {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const q = query.trim().toLowerCase();
  const matches = useMemo(
    () =>
      q
        ? ALL_TOOLS.filter(
            (t) => t.title.toLowerCase().includes(q) || t.cardDescription.toLowerCase().includes(q),
          ).slice(0, 8)
        : [],
    [q],
  );

  return (
    <div className="w-full max-w-[32rem] lg:max-w-[42rem] mx-auto">
      <div
        className={`relative rounded-full bg-white transition-all duration-200 ${
          focused
            ? "shadow-xl ring-2 ring-coral/40 border-transparent"
            : "shadow-soft ring-1 ring-outline-variant/40 hover:shadow-md"
        }`}
      >
        <span
          className="material-symbols-outlined absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 text-coral pointer-events-none"
          style={{ fontSize: 24 }}
          aria-hidden="true"
        >
          search
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Search 30+ tools, merge, compress, convert…"
          aria-label="Search tools"
          className="w-full h-14 sm:h-[60px] pl-[3.25rem] sm:pl-[3.75rem] pr-4 sm:pr-32 rounded-full bg-transparent font-body-md text-body-md text-on-surface placeholder:text-secondary/80 truncate focus:outline-none"
        />
        <Link
          to="/tools"
          className="hidden sm:inline-flex absolute right-2 top-1/2 -translate-y-1/2 items-center gap-1 bg-coral hover:bg-coral-hover text-white h-11 px-5 rounded-full font-label-md text-label-md font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50"
        >
          Browse
        </Link>
      </div>

      {q.length > 0 && (
        <div className="mt-2 rounded-2xl border border-outline-variant/40 bg-white shadow-xl overflow-hidden text-left">
          {matches.length === 0 ? (
            <p className="p-md font-body-md text-body-md text-secondary text-center">
              No tools match “{query}”.
            </p>
          ) : (
            <ul className="max-h-[19rem] overflow-y-auto">
              {matches.map((tool) =>
                isComingSoon(tool.slug) ? (
                  <li
                    key={tool.slug}
                    className="flex items-center gap-3 px-4 py-3 opacity-70 cursor-not-allowed"
                    title="This feature is coming soon!"
                  >
                    <span
                      className="material-symbols-outlined text-coral shrink-0"
                      style={{ fontSize: 20 }}
                      aria-hidden="true"
                    >
                      {tool.icon}
                    </span>
                    <span className="font-body-md text-body-md text-on-surface truncate">
                      {tool.title}
                    </span>
                    <span className="ml-auto shrink-0 rounded-full bg-slate-gray/90 text-white px-2.5 py-1 text-[11px] leading-none font-semibold">
                      Coming Soon
                    </span>
                  </li>
                ) : (
                  <li key={tool.slug}>
                    <Link
                      to="/tools/$slug"
                      params={{ slug: tool.slug }}
                      onClick={() => setQuery("")}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-light-gray transition-colors"
                    >
                      <span
                        className="material-symbols-outlined text-coral shrink-0"
                        style={{ fontSize: 20 }}
                        aria-hidden="true"
                      >
                        {tool.icon}
                      </span>
                      <span className="font-body-md text-body-md text-on-surface truncate">
                        {tool.title}
                      </span>
                      <span className="ml-auto font-body-md text-[13px] text-secondary hidden sm:block truncate max-w-[50%]">
                        {tool.cardDescription}
                      </span>
                    </Link>
                  </li>
                ),
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
