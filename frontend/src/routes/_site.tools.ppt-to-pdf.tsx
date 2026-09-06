import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool } from "../components/GenericTool";

export const Route = createFileRoute("/_site/tools/ppt-to-pdf")({
  head: () => toolHead("ppt-to-pdf"),
  component: () => (
    <GenericTool
      title="PowerPoint to PDF"
      description="Convert your PPT or PPTX presentation into a clean PDF."
      icon="slideshow"
      actionLabel="Convert to PDF"
      endpoint={`${API_BASE}/api/ppt-to-pdf`}
      acceptExt={[".ppt", ".pptx"]}
      acceptAttr=".ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
      outputExt="pdf"
      outputMime="application/pdf"
    />
  ),
});
