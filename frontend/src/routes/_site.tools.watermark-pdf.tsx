import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { useState } from "react";
import { API_BASE } from "../lib/tools";
import { PdfActionTool } from "../components/PdfActionTool";
import { PdfPreview } from "../components/PdfPreviewLazy";

export const Route = createFileRoute("/_site/tools/watermark-pdf")({
  head: () => toolHead("watermark-pdf"),
  component: WatermarkPdfPage,
});

function WatermarkPdfPage() {
  const [opacity, setOpacity] = useState(0.3);
  return (
    <PdfActionTool
      title="Watermark PDF"
      description="Add a text watermark across every page of your PDF."
      icon="branding_watermark"
      actionLabel="Add Watermark"
      endpoint={`${API_BASE}/api/watermark-pdf`}
      validate={(fd) => {
        const text = String(fd.get("text") ?? "").trim();
        if (!text) return "Please enter watermark text.";
        return null;
      }}
      extras={
        <>
          <div>
            <label
              htmlFor="text"
              className="block font-label-md text-label-md font-semibold text-navy mb-2"
            >
              Watermark text
            </label>
            <input
              id="text"
              name="text"
              type="text"
              placeholder="DRAFT"
              required
              maxLength={100}
              className="w-full h-12 px-4 rounded-lg border border-cool-gray bg-white text-navy placeholder:text-slate-gray focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/20 transition-colors"
            />
          </div>

          <details className="group rounded-lg bg-white border border-cool-gray">
            <summary className="flex justify-between items-center px-4 py-3 cursor-pointer list-none font-label-md text-label-md text-navy">
              Advanced options
              <span
                className="material-symbols-outlined transition-transform group-open:rotate-180 text-slate-gray"
                aria-hidden="true"
              >
                expand_more
              </span>
            </summary>
            <div className="px-4 pb-4 pt-1 space-y-4">
              <div>
                <label
                  htmlFor="opacity"
                  className="block font-label-sm text-label-sm text-slate-gray mb-1"
                >
                  Opacity: <span className="text-navy font-semibold">{opacity.toFixed(2)}</span>
                </label>
                <input
                  id="opacity"
                  name="opacity"
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  defaultValue="0.3"
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="w-full accent-coral"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="font_size"
                    className="block font-label-sm text-label-sm text-slate-gray mb-1"
                  >
                    Font size
                  </label>
                  <input
                    id="font_size"
                    name="font_size"
                    type="number"
                    min="8"
                    max="200"
                    defaultValue="40"
                    className="w-full h-10 px-3 rounded-lg border border-cool-gray bg-white text-navy focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rotation"
                    className="block font-label-sm text-label-sm text-slate-gray mb-1"
                  >
                    Rotation (°)
                  </label>
                  <input
                    id="rotation"
                    name="rotation"
                    type="number"
                    min="-180"
                    max="180"
                    defaultValue="45"
                    className="w-full h-10 px-3 rounded-lg border border-cool-gray bg-white text-navy focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/20"
                  />
                </div>
              </div>
            </div>
          </details>
        </>
      }
      preview={(file, values) => <PdfPreview file={file} kind="watermark-pdf" values={values} />}
    />
  );
}
