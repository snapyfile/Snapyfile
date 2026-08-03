import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { ComingSoonPage } from "../components/ComingSoonPage";

export const Route = createFileRoute("/_site/tools/chat-with-pdf")({
  head: () => toolHead("chat-with-pdf"),
  component: ComingSoonPage,
});
