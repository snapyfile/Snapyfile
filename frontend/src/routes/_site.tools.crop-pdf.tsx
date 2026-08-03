import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool, TextField } from "../components/GenericTool";
import { PdfPreview } from "../components/PdfPreviewLazy";

export const Route = createFileRoute("/_site/tools/crop-pdf")({
  head: () => toolHead("crop-pdf"),
  component: () => (
    <GenericTool
      title="Crop PDF"
      description="Crop consistent margins off each page of your PDF."
      icon="crop"
      actionLabel="Crop PDF"
      endpoint={`${API_BASE}/api/crop-pdf`}
      acceptExt={[".pdf"]}
      acceptAttr=".pdf,application/pdf"
      outputExt="pdf"
      outputMime="application/pdf"
      validate={(fd) => {
        const m = Number(fd.get("margin") ?? 0);
        if (!Number.isFinite(m) || m < 0) return "Please enter a valid margin in points.";
        return null;
      }}
      transform={(fd) => {
        const m = String(Number(fd.get("margin") ?? 0));
        fd.delete("margin");
        fd.set("left", m);
        fd.set("top", m);
        fd.set("right", m);
        fd.set("bottom", m);
      }}
      extras={
        <TextField
          name="margin"
          label="Margin to trim (points)"
          type="number"
          defaultValue={20}
          required
          hint="Uniform margin removed from all four sides."
        />
      }
      preview={(file, values) => <PdfPreview file={file} kind="crop-pdf" values={values} />}
    />
  ),
});
