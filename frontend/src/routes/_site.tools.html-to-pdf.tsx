import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool } from "../components/GenericTool";

export const Route = createFileRoute("/_site/tools/html-to-pdf")({
  head: () => toolHead("html-to-pdf"),
  component: () => (
    <GenericTool
      title="HTML to PDF"
      description="Upload an HTML file and turn it into a clean, shareable PDF document."
      icon="code"
      actionLabel="Convert to PDF"
      endpoint={`${API_BASE}/api/html-to-pdf`}
      acceptExt={[".html", ".htm"]}
      acceptAttr=".html,.htm,text/html"
      uploadHeadline="Drop your HTML file here"
      outputExt="pdf"
      outputMime="application/pdf"
    />
  ),
});
