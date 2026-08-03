import { Suspense, lazy } from "react";
import type { PdfPreviewProps } from "./PdfPreview";

/**
 * Deferred entry point for the PDF preview. Keeps the preview renderer (and the
 * pdf.js loader it pulls in) out of each tool route's initial chunk, it is only
 * fetched once the user actually selects a file.
 */
const PdfPreviewImpl = lazy(() => import("./PdfPreview").then((m) => ({ default: m.PdfPreview })));

export function PdfPreview(props: PdfPreviewProps) {
  return (
    <Suspense fallback={null}>
      <PdfPreviewImpl {...props} />
    </Suspense>
  );
}
