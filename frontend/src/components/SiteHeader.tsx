import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import wordmark from "../assets/header-logo.webp";
import { ALL_TOOLS, TOOL_CATEGORIES, isComingSoon } from "../lib/tools";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "./ui/dropdown-menu";

const NAV_LINKS = [
  { to: "/" as const, label: "Home", exact: true },
  { to: "/about" as const, label: "About" },
  { to: "/contact" as const, label: "Contact" },
  { to: "/privacy-policy" as const, label: "Privacy Policy" },
  { to: "/terms-and-conditions" as const, label: "Terms & Conditions" },
];

const TOOLS_BY_SLUG = new Map(ALL_TOOLS.map((t) => [t.slug, t]));
const CATEGORIZED = TOOL_CATEGORIES.map((c) => ({
  ...c,
  tools: c.slugs
    .filter((s) => !isComingSoon(s))
    .map((s) => TOOLS_BY_SLUG.get(s))
    .filter((t): t is (typeof ALL_TOOLS)[number] => Boolean(t)),
})).filter((c) => c.tools.length > 0);

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [mobileCategoryOpen, setMobileCategoryOpen] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const toolsWrapRef = useRef<HTMLDivElement | null>(null);
  const megaPanelRef = useRef<HTMLDivElement | null>(null);
  const toolsCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const linkBase =
    "font-label-md text-label-md whitespace-nowrap hover:text-coral transition-colors duration-200 pb-1 border-b-2 border-transparent rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white";
  const linkClass = linkBase;
  const activeClass = "text-coral font-bold border-coral";
  const activeLinkClass = `${linkBase} ${activeClass}`;

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      const t = e.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(t) &&
        buttonRef.current &&
        !buttonRef.current.contains(t)
      ) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Close tools mega-menu on outside click / Escape
  useEffect(() => {
    if (!toolsOpen) return;
    function onDoc(e: MouseEvent) {
      const t = e.target as Node;
      const insideTrigger = toolsWrapRef.current?.contains(t) ?? false;
      const insidePanel = megaPanelRef.current?.contains(t) ?? false;
      if (!insideTrigger && !insidePanel) {
        setToolsOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setToolsOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [toolsOpen]);

  function openTools() {
    if (toolsCloseTimer.current) clearTimeout(toolsCloseTimer.current);
    setToolsOpen(true);
  }
  function scheduleCloseTools() {
    if (toolsCloseTimer.current) clearTimeout(toolsCloseTimer.current);
    toolsCloseTimer.current = setTimeout(() => setToolsOpen(false), 150);
  }

  return (
    <header className="w-full sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-outline-variant/20 shadow-sm">
      <nav className="flex items-center justify-between gap-4 lg:gap-8 xl:gap-10 w-full px-margin-mobile md:px-margin-desktop py-3 max-w-7xl mx-auto">
        <Link
          to="/"
          className="flex items-center shrink-0 rounded-md outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 focus-visible:ring-0"
          onClick={() => setOpen(false)}
          aria-label="SnapyFile home"
        >
          <img
            src={wordmark}
            alt="SnapyFile"
            width={192}
            height={96}
            decoding="async"
            fetchPriority="high"
            className="h-9 sm:h-11 md:h-12 lg:h-[48px] w-auto"
          />
          <span className="sr-only">SnapyFile</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-5 lg:gap-6 xl:gap-8 min-w-0">
          <Link
            to="/"
            className={linkClass}
            activeProps={{ className: activeClass }}
            inactiveProps={{ className: "text-navy" }}
            activeOptions={{ exact: true }}
          >
            Home
          </Link>
          <div
            ref={toolsWrapRef}
            className="relative"
            onMouseEnter={openTools}
            onMouseLeave={scheduleCloseTools}
          >
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={toolsOpen}
              onClick={() => setToolsOpen((v) => !v)}
              onFocus={openTools}
              className={`${toolsOpen ? activeLinkClass : `${linkClass} text-navy`} inline-flex items-center gap-1 outline-none`}
            >
              Tools
              <span
                className="material-symbols-outlined transition-transform duration-200"
                style={{ fontSize: 18, transform: toolsOpen ? "rotate(180deg)" : "none" }}
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>
          </div>
          <Link
            to="/about"
            className={linkClass}
            activeProps={{ className: activeClass }}
            inactiveProps={{ className: "text-navy" }}
          >
            About
          </Link>
          <Link
            to="/contact"
            className={linkClass}
            activeProps={{ className: activeClass }}
            inactiveProps={{ className: "text-navy" }}
          >
            Contact
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger
              className={`${linkClass} text-navy inline-flex items-center gap-1 outline-none`}
            >
              Legal
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 18 }}
                aria-hidden="true"
              >
                expand_more
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white text-navy">
              <DropdownMenuItem asChild>
                <Link to="/privacy-policy" className="w-full cursor-pointer">
                  Privacy Policy
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/terms-and-conditions" className="w-full cursor-pointer">
                  Terms &amp; Conditions
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="hidden lg:block shrink-0">
          <Link
            to="/tools"
            className="bg-coral hover:bg-coral-hover text-white px-6 py-2.5 rounded-full font-label-md text-label-md font-semibold shadow-md active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          ref={buttonRef}
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav-panel"
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden inline-flex items-center justify-center h-11 w-11 rounded-lg text-navy hover:bg-light-gray transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50"
        >
          {open ? (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </nav>

      {/* Desktop mega menu */}
      <div
        ref={megaPanelRef}
        className={`hidden lg:block absolute left-0 right-0 top-full z-40 transition-all duration-200 ease-out ${
          toolsOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
        onMouseEnter={openTools}
        onMouseLeave={scheduleCloseTools}
      >
        <div className="mx-auto max-w-7xl px-margin-desktop pt-2 pb-4">
          <div className="bg-white rounded-xl shadow-xl border border-cool-gray/60 p-4">
            <div className="grid grid-cols-4 gap-x-5 gap-y-3">
              {CATEGORIZED.map((cat) => (
                <div key={cat.id} className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span
                      className="material-symbols-outlined text-coral"
                      style={{ fontSize: 17 }}
                      aria-hidden="true"
                    >
                      {cat.icon}
                    </span>
                    <h3 className="font-label-sm text-label-sm font-bold text-navy uppercase tracking-wide">
                      {cat.name}
                    </h3>
                  </div>
                  <ul className="space-y-0.5">
                    {cat.tools.map((tool) => (
                      <li key={tool.slug}>
                        <Link
                          to="/tools/$slug"
                          params={{ slug: tool.slug }}
                          onClick={() => setToolsOpen(false)}
                          className="flex items-center gap-1.5 text-[13px] leading-tight py-0.5 font-body-md text-slate-gray hover:text-coral transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50"
                        >
                          <span
                            className="material-symbols-outlined text-coral/80 shrink-0"
                            style={{ fontSize: 16 }}
                            aria-hidden="true"
                          >
                            {tool.icon}
                          </span>
                          <span className="truncate">{tool.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-cool-gray/60 flex justify-end">
              <Link
                to="/tools"
                onClick={() => setToolsOpen(false)}
                className="inline-flex items-center gap-1 font-label-sm text-label-sm font-semibold text-coral hover:text-coral-hover transition-colors"
              >
                View All Tools
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 16 }}
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile slide-down panel */}
      <div
        id="mobile-nav-panel"
        ref={panelRef}
        className={`lg:hidden overflow-hidden bg-white border-t border-cool-gray transition-[max-height,opacity] duration-300 ease-out ${
          open ? "max-h-[85vh] opacity-100 overflow-y-auto" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-margin-mobile py-4 flex flex-col gap-1">
          {/* Home */}
          <Link
            to="/"
            onClick={() => setOpen(false)}
            activeOptions={{ exact: true }}
            className="block px-3 py-2.5 rounded-lg font-label-md text-label-md hover:bg-light-gray hover:text-coral transition-colors"
            activeProps={{ className: "text-coral font-bold bg-light-gray" }}
            inactiveProps={{ className: "text-navy" }}
          >
            Home
          </Link>

          {/* Tools accordion */}
          <div>
            <button
              type="button"
              aria-expanded={mobileToolsOpen}
              onClick={() => setMobileToolsOpen((v) => !v)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-label-md text-label-md text-navy hover:bg-light-gray hover:text-coral transition-colors"
            >
              <span>Tools</span>
              <span
                className="material-symbols-outlined transition-transform duration-200"
                style={{ fontSize: 20, transform: mobileToolsOpen ? "rotate(180deg)" : "none" }}
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>
            <div
              className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-out ${
                mobileToolsOpen ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="pl-2 py-1 flex flex-col gap-0.5">
                {CATEGORIZED.map((cat) => {
                  const catOpen = mobileCategoryOpen === cat.id;
                  return (
                    <div key={cat.id}>
                      <button
                        type="button"
                        aria-expanded={catOpen}
                        onClick={() => setMobileCategoryOpen(catOpen ? null : cat.id)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg font-label-sm text-label-sm text-navy hover:bg-light-gray transition-colors"
                      >
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="material-symbols-outlined text-coral"
                            style={{ fontSize: 18 }}
                            aria-hidden="true"
                          >
                            {cat.icon}
                          </span>
                          {cat.name}
                        </span>
                        <span
                          className="material-symbols-outlined transition-transform duration-200"
                          style={{ fontSize: 20, transform: catOpen ? "rotate(180deg)" : "none" }}
                          aria-hidden="true"
                        >
                          expand_more
                        </span>
                      </button>
                      <div
                        className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-out ${
                          catOpen ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
                        }`}
                      >
                        <ul className="pl-8 pr-3 py-1 flex flex-col gap-0.5">
                          {cat.tools.map((tool) => (
                            <li key={tool.slug}>
                              <Link
                                to="/tools/$slug"
                                params={{ slug: tool.slug }}
                                onClick={() => {
                                  setOpen(false);
                                  setMobileToolsOpen(false);
                                  setMobileCategoryOpen(null);
                                }}
                                className="flex items-center gap-2 px-2 py-1.5 rounded-md text-[13px] leading-tight font-body-md text-slate-gray hover:text-coral hover:bg-light-gray transition-colors"
                              >
                                <span
                                  className="material-symbols-outlined text-coral/80 shrink-0"
                                  style={{ fontSize: 18 }}
                                  aria-hidden="true"
                                >
                                  {tool.icon}
                                </span>
                                <span className="truncate">{tool.title}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })}
                <Link
                  to="/tools"
                  onClick={() => {
                    setOpen(false);
                    setMobileToolsOpen(false);
                    setMobileCategoryOpen(null);
                  }}
                  className="mt-1 mx-3 inline-flex items-center gap-1 px-2 py-2 rounded-md font-label-md text-label-md font-semibold text-coral hover:text-coral-hover"
                >
                  View All Tools
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 18 }}
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>
          </div>

          {NAV_LINKS.filter((l) => l.to !== "/").map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              activeOptions={
                l.exact === false
                  ? { exact: false }
                  : l.exact === true
                    ? { exact: true }
                    : undefined
              }
              className="block px-3 py-2.5 rounded-lg font-label-md text-label-md hover:bg-light-gray hover:text-coral transition-colors"
              activeProps={{ className: "text-coral font-bold bg-light-gray" }}
              inactiveProps={{ className: "text-navy" }}
            >
              {l.label}
            </Link>
          ))}
          <Link
            to="/tools"
            onClick={() => setOpen(false)}
            className="mt-2 block text-center bg-coral hover:bg-coral-hover text-white font-semibold px-6 py-3 rounded-full font-label-md text-label-md active:scale-95 transition-all"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
