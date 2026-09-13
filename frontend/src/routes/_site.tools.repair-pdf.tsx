import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool } from "../components/GenericTool";

export const Route = createFileRoute("/_site/tools/repair-pdf")({
  head: () => toolHead("repair-pdf"),
  component: () => (
    <GenericTool
      title="Repair PDF"
      description="Attempt to fix and recover a damaged or corrupted PDF."
      icon="build"
      actionLabel="Repair PDF"
      endpoint={`${API_BASE}/api/repair-pdf`}
      acceptExt={[".pdf"]}
      acceptAttr=".pdf,application/pdf"
      outputExt="pdf"
      outputMime="application/pdf"
    />
  ),
});
