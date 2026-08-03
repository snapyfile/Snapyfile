import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool, TextField } from "../components/GenericTool";
import { PdfPreview } from "../components/PdfPreviewLazy";

export const Route = createFileRoute("/_site/tools/remove-pages")({
  head: () => toolHead("remove-pages"),
  component: () => (
    <GenericTool
      title="Remove Pages"
      description="Delete one or more pages from your PDF."
      icon="delete_sweep"
      actionLabel="Remove Pages"
      endpoint={`${API_BASE}/api/remove-pages`}
      acceptExt={[".pdf"]}
      acceptAttr=".pdf,application/pdf"
      outputExt="pdf"
      outputMime="application/pdf"
      validate={(fd) => {
        const p = String(fd.get("pages") ?? "").trim();
        if (!p) return "Please enter the page numbers to remove.";
        return null;
      }}
      extras={
        <TextField
          name="pages"
          label="Pages to remove"
          placeholder="e.g. 1, 3, 5-7"
          required
          hint="Comma-separated page numbers or ranges."
        />
      }
      preview={(file, values) => <PdfPreview file={file} kind="remove-pages" values={values} />}
    />
  ),
});
