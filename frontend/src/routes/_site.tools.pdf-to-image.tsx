import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool } from "../components/GenericTool";

export const Route = createFileRoute("/_site/tools/pdf-to-image")({
  head: () => toolHead("pdf-to-image"),
  component: () => (
    <GenericTool
      title="PDF to Image"
      description="Turn each page of your PDF into an image, delivered as a ZIP archive."
      icon="photo_library"
      actionLabel="Convert to Images"
      endpoint={`${API_BASE}/api/pdf-to-img`}
      acceptExt={[".pdf"]}
      acceptAttr=".pdf,application/pdf"
      outputExt="zip"
      outputMime="application/zip"
    />
  ),
});
