import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool } from "../components/GenericTool";

export const Route = createFileRoute("/_site/tools/pdf-to-ppt")({
  head: () => toolHead("pdf-to-ppt"),
  component: () => (
    <GenericTool
      title="PDF to PowerPoint"
      description="Convert your PDF into an editable PowerPoint (PPTX) file."
      icon="co_present"
      actionLabel="Convert to PPTX"
      endpoint={`${API_BASE}/api/pdf-to-ppt`}
      acceptExt={[".pdf"]}
      acceptAttr=".pdf,application/pdf"
      outputExt="pptx"
      outputMime="application/vnd.openxmlformats-officedocument.presentationml.presentation"
    />
  ),
});
