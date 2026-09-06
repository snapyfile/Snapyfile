import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool } from "../components/GenericTool";

export const Route = createFileRoute("/_site/tools/pdf-to-markdown")({
  head: () => toolHead("pdf-to-markdown"),
  component: () => (
    <GenericTool
      title="PDF to Markdown"
      description="Convert your PDF into clean, structured Markdown text."
      icon="article"
      actionLabel="Convert to Markdown"
      endpoint={`${API_BASE}/api/pdf-to-markdown`}
      acceptExt={[".pdf"]}
      acceptAttr=".pdf,application/pdf"
      outputExt="md"
      outputMime="text/markdown"
    />
  ),
});
