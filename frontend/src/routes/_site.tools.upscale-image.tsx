import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { GenericTool, SelectField } from "../components/GenericTool";

export const Route = createFileRoute("/_site/tools/upscale-image")({
  head: () => toolHead("upscale-image"),
  component: () => (
    <GenericTool
      title="Upscale Image"
      description="Increase the resolution of your images with AI-powered upscaling."
      icon="hd"
      actionLabel="Upscale Image"
      endpoint={`${API_BASE}/api/upscale-img`}
      acceptExt={[".jpg", ".jpeg", ".png", ".webp"]}
      acceptAttr=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
      extras={
        <SelectField
          name="scale_factor"
          label="Upscale factor"
          defaultValue="2"
          options={[
            { value: "2", label: "2× (recommended)" },
            { value: "4", label: "4× (max detail)" },
          ]}
        />
      }
    />
  ),
});
