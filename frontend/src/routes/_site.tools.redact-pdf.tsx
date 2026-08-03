import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool, TextField } from "../components/GenericTool";
import { PdfPreview } from "../components/PdfPreviewLazy";

export const Route = createFileRoute("/_site/tools/redact-pdf")({
  head: () => toolHead("redact-pdf"),
  component: () => (
    <GenericTool
      title="Redact PDF"
      description="Black out sensitive words or phrases inside your PDF."
      icon="visibility_off"
      actionLabel="Redact PDF"
      endpoint={`${API_BASE}/api/redact-pdf`}
      acceptExt={[".pdf"]}
      acceptAttr=".pdf,application/pdf"
      outputExt="pdf"
      outputMime="application/pdf"
      validate={(fd) => {
        const t = String(fd.get("terms") ?? "").trim();
        if (!t) return "Please enter at least one word or phrase to redact.";
        return null;
      }}
      extras={
        <TextField
          name="terms"
          label="Words or phrases to redact"
          placeholder="e.g. john@example.com, SSN, confidential"
          required
          hint="Comma-separated. Each match will be permanently blacked out."
        />
      }
      preview={(file, values) => <PdfPreview file={file} kind="redact-pdf" values={values} />}
    />
  ),
});
