import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool, SelectField } from "../components/GenericTool";

export const Route = createFileRoute("/_site/tools/scan-pdf")({
  head: () => toolHead("scan-pdf"),
  component: () => (
    <GenericTool
      title="Scan PDF (OCR)"
      description="Run OCR on a scanned PDF so the text becomes selectable and searchable."
      icon="document_scanner"
      actionLabel="Run OCR"
      endpoint={`${API_BASE}/api/scan-pdf`}
      acceptExt={[".pdf"]}
      acceptAttr=".pdf,application/pdf"
      outputExt="pdf"
      outputMime="application/pdf"
      extras={
        <SelectField
          name="language"
          label="OCR language"
          defaultValue="eng"
          options={[
            { value: "eng", label: "English" },
            { value: "spa", label: "Spanish" },
            { value: "fra", label: "French" },
            { value: "deu", label: "German" },
            { value: "ita", label: "Italian" },
            { value: "por", label: "Portuguese" },
            { value: "hin", label: "Hindi" },
            { value: "chi_sim", label: "Chinese (Simplified)" },
            { value: "jpn", label: "Japanese" },
            { value: "ara", label: "Arabic" },
          ]}
        />
      }
    />
  ),
});