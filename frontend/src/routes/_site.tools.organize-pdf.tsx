import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool, TextField } from "../components/GenericTool";
import { PdfPreview } from "../components/PdfPreviewLazy";

export const Route = createFileRoute("/_site/tools/organize-pdf")({
  head: () => toolHead("organize-pdf"),
  component: () => (
    <GenericTool
      title="Organize PDF"
      description="Rearrange the pages of a PDF into a new order."
      icon="reorder"
      actionLabel="Reorder PDF"
      endpoint={`${API_BASE}/api/organize-pdf`}
      acceptExt={[".pdf"]}
      acceptAttr=".pdf,application/pdf"
      outputExt="pdf"
      outputMime="application/pdf"
      validate={(fd) => {
        const p = String(fd.get("order") ?? "").trim();
        if (!p) return "Please enter the new page order.";
        return null;
      }}
      extras={
        <TextField
          name="order"
          label="New page order"
          placeholder="e.g. 3, 1, 2, 4"
          required
          hint="Comma-separated page numbers in the order you want."
        />
      }
      preview={(file, values) => <PdfPreview file={file} kind="organize-pdf" values={values} />}
    />
  ),
});
