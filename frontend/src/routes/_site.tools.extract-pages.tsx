import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool, TextField } from "../components/GenericTool";
import { PdfPreview } from "../components/PdfPreviewLazy";

export const Route = createFileRoute("/_site/tools/extract-pages")({
  head: () => toolHead("extract-pages"),
  component: () => (
    <GenericTool
      title="Extract Pages"
      description="Extract a range of pages from a PDF into a brand new document."
      icon="file_copy"
      actionLabel="Extract Pages"
      endpoint={`${API_BASE}/api/extract-pages`}
      acceptExt={[".pdf"]}
      acceptAttr=".pdf,application/pdf"
      outputExt="pdf"
      outputMime="application/pdf"
      validate={(fd) => {
        const p = String(fd.get("pages") ?? "").trim();
        if (!p) return "Please enter the pages to extract.";
        return null;
      }}
      extras={
        <TextField
          name="pages"
          label="Pages to extract"
          placeholder="e.g. 2-5, 8"
          required
          hint="Comma-separated page numbers or ranges."
        />
      }
      preview={(file, values) => <PdfPreview file={file} kind="extract-pages" values={values} />}
    />
  ),
});
