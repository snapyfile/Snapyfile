import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool } from "../components/GenericTool";

export const Route = createFileRoute("/_site/tools/image-to-pdf")({
  head: () => toolHead("image-to-pdf"),
  component: () => (
    <GenericTool
      title="Image to PDF"
      description="Convert a JPG, PNG, or WebP image into a single-page PDF."
      icon="image"
      actionLabel="Convert to PDF"
      endpoint={`${API_BASE}/api/img-to-pdf`}
      fileFieldName="files"
      acceptExt={[".jpg", ".jpeg", ".png", ".webp"]}
      acceptAttr=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
      outputExt="pdf"
      outputMime="application/pdf"
    />
  ),
});
