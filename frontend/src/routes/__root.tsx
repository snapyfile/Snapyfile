import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { GA_MEASUREMENT_ID, trackPageView } from "../lib/analytics";
import { SITE_URL, absoluteUrl } from "../lib/seo-constants";

const POPULAR_404_TOOLS = [
  { slug: "merge-pdf", title: "Merge PDF" },
  { slug: "split-pdf", title: "Split PDF" },
  { slug: "compress-pdf", title: "Compress PDF" },
  { slug: "pdf-to-word", title: "PDF to Word" },
];

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-[28rem] text-center">
        <h1 className="text-7xl font-bold text-primary">404</h1>
        <h2 className="mt-4 text-headline-md text-on-surface">Page not found</h2>
        <p className="mt-2 text-body-md text-on-surface-variant">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-label-md font-bold text-on-primary transition-colors hover:opacity-90"
          >
            Go home
          </Link>
        </div>
        <p className="mt-8 text-label-md font-semibold text-on-surface">Popular tools</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {POPULAR_404_TOOLS.map((t) => (
            <Link
              key={t.slug}
              to="/tools/$slug"
              params={{ slug: t.slug }}
              className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 text-label-md text-on-surface transition-colors hover:text-primary hover:border-primary"
            >
              {t.title}
            </Link>
          ))}
        </div>
        <div className="mt-4">
          <Link to="/tools" className="text-label-md font-semibold text-primary hover:opacity-90">
            Browse all tools
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-[28rem] text-center">
        <h1 className="text-headline-md text-on-surface">This page didn't load</h1>
        <p className="mt-2 text-body-md text-on-surface-variant">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-label-md font-bold text-on-primary transition-colors hover:opacity-90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-lg border border-outline-variant bg-surface-container-lowest px-6 py-3 text-label-md font-bold text-on-surface"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "SnapyFile | Every file tool you need, in one place." },
      {
        name: "description",
        content:
          "Convert Word, PDF, and Excel files fast and free with SnapyFile. Simple, secure document conversion in your browser.",
      },
      { property: "og:title", content: "SnapyFile | Every file tool you need, in one place." },
      {
        property: "og:description",
        content: "Convert Word, PDF, and Excel files fast and free with SnapyFile.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "icon", href: "/favicon.png", sizes: "any" },
      { rel: "apple-touch-icon", href: "/favicon.png" },
      { rel: "icon", href: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { rel: "icon", href: "/favicon-192x192.png", type: "image/png", sizes: "192x192" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0..1,0&icon_names=add,arrow_back,arrow_downward,arrow_forward,arrow_outward,arrow_right,arrow_upward,article,auto_awesome,autorenew,bolt,branding_watermark,bug_report,build,call_merge,chat_bubble,check_circle,chevron_right,close,cloud_done,co_present,code,compress,contacts,content_cut,crop,dashboard,delete_sweep,description,document_scanner,download,draft,drag_indicator,edit_note,encrypted,error,error_outline,expand_more,file_copy,forum,grid_view,hd,history_toggle_off,hourglass_empty,image,logout,lock,lock_open,mail,menu,open_in_new,person,photo_library,picture_as_pdf,pin,privacy_tip,qr_code_2,rate_review,refresh,reorder,schedule,search,security,send,sentiment_very_satisfied,shield,slideshow,smartphone,star,sync_alt,table_chart,translate,tune,upload_file,verified_user,visibility_off,workspace_premium&display=block",
      },
    ],
    scripts: [
      { src: `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`, async: true },
      {
        children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}',{send_page_view:false});`,
      },
      {
        // Site-wide entity schema (Organization + WebSite). Additive only -
        // every page already carries its own more specific schema (tool
        // pages: SoftwareApplication/FAQPage, blog posts: BlogPosting) via
        // lib/tool-seo.ts / lib/blog-seo.ts, which is untouched by this.
        // This is the one piece that was missing at the site level:
        // without it, nothing tells Google/AI search "these pages all
        // belong to one organization called SnapyFile" - it's standard on
        // established sites in this space and there's no working SEO here
        // to disturb, since nothing previously occupied this spot.
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": `${SITE_URL}/#organization`,
              name: "SnapyFile",
              url: SITE_URL,
              logo: absoluteUrl("/favicon-192x192.png"),
            },
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/#website`,
              url: SITE_URL,
              name: "SnapyFile",
              publisher: { "@id": `${SITE_URL}/#organization` },
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  // Initial load page_view (route-change views come from the router subscription).
  useEffect(() => {
    trackPageView(window.location.pathname + window.location.search);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
