import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { ComingSoonPage } from "../components/ComingSoonPage";

export const Route = createFileRoute("/_site/tools/scan-pdf")({
  head: () => toolHead("scan-pdf"),
  component: ComingSoonPage,
});
