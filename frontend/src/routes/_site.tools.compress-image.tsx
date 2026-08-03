import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool, SelectField } from "../components/GenericTool";

export const Route = createFileRoute("/_site/tools/compress-image")({
  head: () => toolHead("compress-image"),
  component: () => (
    <GenericTool
      title="Compress Image"
      description="Reduce your image file size while keeping the quality intact."
      icon="compress"
      actionLabel="Compress Image"
      endpoint={`${API_BASE}/api/compress-img`}
      acceptExt={[".jpg", ".jpeg", ".png", ".webp"]}
      acceptAttr=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
      extras={
        <SelectField
          name="quality"
          label="Compression level"
          defaultValue="medium"
          options={[
            { value: "low", label: "Low (smallest file)" },
            { value: "medium", label: "Medium (recommended)" },
            { value: "high", label: "High (best quality)" },
          ]}
        />
      }
    />
  ),
});