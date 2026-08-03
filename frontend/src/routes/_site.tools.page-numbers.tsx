import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool, SelectField } from "../components/GenericTool";
import { PdfPreview } from "../components/PdfPreviewLazy";

export const Route = createFileRoute("/_site/tools/page-numbers")({
  head: () => toolHead("page-numbers"),
  component: () => (
    <GenericTool
      title="Add Page Numbers"
      description="Add page numbers to your PDF in the position you choose."
      icon="pin"
      actionLabel="Add Page Numbers"
      endpoint={`${API_BASE}/api/page-numbers`}
      acceptExt={[".pdf"]}
      acceptAttr=".pdf,application/pdf"
      outputExt="pdf"
      outputMime="application/pdf"
      extras={
        <SelectField
          name="position"
          label="Position"
          defaultValue="bottom-center"
          options={[
            { value: "top-left", label: "Top left" },
            { value: "top-center", label: "Top center" },
            { value: "top-right", label: "Top right" },
            { value: "bottom-left", label: "Bottom left" },
            { value: "bottom-center", label: "Bottom center" },
            { value: "bottom-right", label: "Bottom right" },
          ]}
        />
      }
      preview={(file, values) => <PdfPreview file={file} kind="page-numbers" values={values} />}
    />
  ),
});
