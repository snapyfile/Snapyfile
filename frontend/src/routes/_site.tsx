import { Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { DecorBackground } from "../components/DecorBackground";

// Heavy, below-the-fold SEO copy for tool pages, loaded only when a tool page renders.
const ToolSeoContent = lazy(() =>
  import("../components/ToolSeoContent").then((m) => ({ default: m.ToolSeoContent })),
);

export const Route = createFileRoute("/_site")({
  component: SiteLayout,
});

function SiteLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const match = /^\/tools\/([a-z0-9-]+)\/?$/.exec(pathname);
  const toolSlug = match?.[1];

  return (
    <div
      className="min-h-dvh flex flex-col text-on-surface relative overflow-x-hidden bg-background"
      style={{
        backgroundImage:
          "radial-gradient(circle at top right, rgba(255, 218, 215, 0.4) 0%, rgba(248, 249, 255, 1) 50%)",
      }}
    >
      <SiteHeader />
      <main className="flex-grow w-full relative isolate">
        <DecorBackground />
        <Outlet />
        {toolSlug && (
          <Suspense fallback={null}>
            <ToolSeoContent slug={toolSlug} />
          </Suspense>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}


