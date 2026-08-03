import { useEffect, useRef, useState } from "react";

export type PdfPreviewKind =
  | "page-numbers"
  | "crop-pdf"
  | "watermark-pdf"
  | "redact-pdf"
  | "extract-pages"
  | "remove-pages"
  | "organize-pdf";

export type PdfPreviewProps = {
  file: File;
  kind: PdfPreviewKind;
  values: Record<string, string>;
};

const MAX_WIDTH = 320;
const THUMB_WIDTH = 64;
const MAX_THUMBS = 12;

/** Parse strings like "2-5, 8, 10-12" into a sorted, de-duped array of 1-based page numbers. */
function parsePageRanges(input: string): number[] {
  const out = new Set<number>();
  if (!input) return [];
  const parts = input.split(",");
  for (const raw of parts) {
    const part = raw.trim();
    if (!part) continue;
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      let start = parseInt(rangeMatch[1], 10);
      let end = parseInt(rangeMatch[2], 10);
      if (Number.isFinite(start) && Number.isFinite(end)) {
        if (start > end) [start, end] = [end, start];
        for (let i = start; i <= end && i - start < 5000; i++) out.add(i);
      }
      continue;
    }
    const single = parseInt(part, 10);
    if (Number.isFinite(single) && single > 0) out.add(single);
  }
  return Array.from(out).sort((a, b) => a - b);
}

/** Parse an order list like "3, 1, 2, 4" preserving given order (not de-duped/sorted). */
function parseOrderList(input: string): number[] {
  if (!input) return [];
  return input
    .split(",")
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => Number.isFinite(n) && n > 0);
}

type PdfViewport = { width: number; height: number };

type PdfPage = {
  getViewport: (opts: { scale: number }) => PdfViewport;
  render: (opts: { canvasContext: CanvasRenderingContext2D; viewport: PdfViewport }) => {
    promise: Promise<void>;
  };
};

type PdfDoc = {
  numPages: number;
  getPage: (n: number) => Promise<PdfPage>;
};

async function loadPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  const workerUrl = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  return pdfjs;
}

export function PdfPreview({ file, kind, values }: PdfPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [doc, setDoc] = useState<PdfDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState<{ width: number; height: number } | null>(null);

  const isStrip = kind === "extract-pages" || kind === "remove-pages" || kind === "organize-pdf";

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setDoc(null);
    (async () => {
      try {
        const pdfjs = await loadPdfjs();
        const buf = await file.arrayBuffer();
        const task = pdfjs.getDocument({ data: buf });
        const pdf = await task.promise;
        if (cancelled) return;
        setDoc(pdf as unknown as PdfDoc);
      } catch (err) {
        if (!cancelled) setError("Couldn't render a preview for this file.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [file]);

  // Render single-page canvas for non-strip kinds.
  useEffect(() => {
    if (isStrip || !doc || !canvasRef.current) return;
    let cancelled = false;
    (async () => {
      try {
        const page = await doc.getPage(1);
        if (cancelled) return;
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = MAX_WIDTH / baseViewport.width;
        const viewport = page.getViewport({ scale });
        setPageSize({ width: baseViewport.width, height: baseViewport.height });
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        await page.render({ canvasContext: ctx, viewport }).promise;
      } catch {
        // ignore render errors; keep card empty
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [doc, isStrip]);

  return (
    <div className="mb-md p-md bg-white border border-cool-gray rounded-xl">
      <p className="font-label-md text-label-md font-semibold text-navy mb-3">Preview</p>
      {loading && <p className="font-label-sm text-label-sm text-slate-gray">Loading preview…</p>}
      {error && <p className="font-label-sm text-label-sm text-slate-gray">{error}</p>}
      {!loading && !error && doc && isStrip && <PageStrip doc={doc} kind={kind} values={values} />}
      {!loading && !error && doc && !isStrip && (
        <div className="flex justify-center">
          <div className="relative inline-block">
            <canvas ref={canvasRef} className="border border-cool-gray rounded-md block" />
            {kind === "page-numbers" && pageSize && (
              <PageNumberOverlay position={values.position || "bottom-center"} />
            )}
            {kind === "crop-pdf" && pageSize && canvasRef.current && (
              <CropOverlay
                margin={Number(values.margin) || 0}
                pageWidthPt={pageSize.width}
                pageHeightPt={pageSize.height}
                canvasWidth={canvasRef.current.width}
                canvasHeight={canvasRef.current.height}
              />
            )}
            {kind === "watermark-pdf" && (
              <WatermarkOverlay
                text={values.text || "DRAFT"}
                opacity={Number(values.opacity) || 0.3}
                rotation={Number(values.rotation) || 45}
              />
            )}
            {kind === "redact-pdf" && <RedactOverlay terms={values.terms || ""} />}
          </div>
        </div>
      )}
    </div>
  );
}

function PageNumberOverlay({ position }: { position: string }) {
  const posClasses: Record<string, string> = {
    "top-left": "top-2 left-2",
    "top-center": "top-2 left-1/2 -translate-x-1/2",
    "top-right": "top-2 right-2",
    "bottom-left": "bottom-2 left-2",
    "bottom-center": "bottom-2 left-1/2 -translate-x-1/2",
    "bottom-right": "bottom-2 right-2",
  };
  return (
    <div
      className={`absolute ${posClasses[position] ?? posClasses["bottom-center"]} bg-coral text-white text-[10px] font-semibold rounded px-1.5 py-0.5 shadow-sm`}
    >
      1
    </div>
  );
}

function CropOverlay({
  margin,
  pageWidthPt,
  pageHeightPt,
  canvasWidth,
  canvasHeight,
}: {
  margin: number;
  pageWidthPt: number;
  pageHeightPt: number;
  canvasWidth: number;
  canvasHeight: number;
}) {
  if (!pageWidthPt || !pageHeightPt) return null;
  const marginXPct = Math.min(48, (margin / pageWidthPt) * 100);
  const marginYPct = Math.min(48, (margin / pageHeightPt) * 100);
  return (
    <div
      className="absolute border-2 border-dashed border-coral pointer-events-none"
      style={{
        top: `${marginYPct}%`,
        left: `${marginXPct}%`,
        right: `${marginXPct}%`,
        bottom: `${marginYPct}%`,
      }}
    />
  );
}

function WatermarkOverlay({
  text,
  opacity,
  rotation,
}: {
  text: string;
  opacity: number;
  rotation: number;
}) {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
      <span
        className="text-navy font-bold whitespace-nowrap"
        style={{
          opacity: Math.min(1, Math.max(0.05, opacity)),
          transform: `rotate(${-rotation}deg)`,
          fontSize: "14px",
        }}
      >
        {text || "DRAFT"}
      </span>
    </div>
  );
}

function RedactOverlay({ terms }: { terms: string }) {
  const list = terms
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  if (list.length === 0) return null;
  return (
    <div className="absolute inset-x-0 bottom-0 bg-white/90 backdrop-blur-sm p-1.5">
      <p className="font-label-sm text-label-sm text-slate-gray mb-1">Terms to redact</p>
      <div className="flex flex-wrap gap-1">
        {list.map((t, i) => (
          <span
            key={i}
            className="inline-block bg-black text-white text-[10px] rounded px-1.5 py-0.5"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function PageStrip({
  doc,
  kind,
  values,
}: {
  doc: PdfDoc;
  kind: PdfPreviewKind;
  values: Record<string, string>;
}) {
  const numPages = doc.numPages;
  const count = Math.min(numPages, MAX_THUMBS);
  const pageNumbers = Array.from({ length: count }, (_, i) => i + 1);

  const selected = kind === "extract-pages" ? new Set(parsePageRanges(values.pages || "")) : null;
  const removed = kind === "remove-pages" ? new Set(parsePageRanges(values.pages || "")) : null;
  const order = kind === "organize-pdf" ? parseOrderList(values.order || "") : null;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {pageNumbers.map((n) => (
          <PageThumb
            key={n}
            doc={doc}
            pageNumber={n}
            kind={kind}
            selected={selected}
            removed={removed}
            order={order}
          />
        ))}
        {numPages > MAX_THUMBS && (
          <div className="flex items-center justify-center w-16 h-20 rounded-md border border-dashed border-cool-gray text-slate-gray font-label-sm text-label-sm">
            +{numPages - MAX_THUMBS}
          </div>
        )}
      </div>
      {kind === "extract-pages" && (
        <p className="mt-2 font-label-sm text-label-sm text-slate-gray">
          Coral border = pages that will be extracted.
        </p>
      )}
      {kind === "remove-pages" && (
        <p className="mt-2 font-label-sm text-label-sm text-slate-gray">
          Greyed / struck-through = pages that will be removed.
        </p>
      )}
      {kind === "organize-pdf" && (
        <p className="mt-2 font-label-sm text-label-sm text-slate-gray">
          Numbers show the new page order (only pages you listed are numbered).
        </p>
      )}
    </div>
  );
}

function PageThumb({
  doc,
  pageNumber,
  kind,
  selected,
  removed,
  order,
}: {
  doc: PdfDoc;
  pageNumber: number;
  kind: PdfPreviewKind;
  selected: Set<number> | null;
  removed: Set<number> | null;
  order: number[] | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const page = await doc.getPage(pageNumber);
        if (cancelled) return;
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = THUMB_WIDTH / baseViewport.width;
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        await page.render({ canvasContext: ctx, viewport }).promise;
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [doc, pageNumber]);

  const isSelected = selected?.has(pageNumber);
  const isRemoved = removed?.has(pageNumber);
  const orderIdx = order ? order.indexOf(pageNumber) : -1;

  let borderClass = "border-cool-gray";
  if (kind === "extract-pages" && isSelected) borderClass = "border-coral border-2";
  if (kind === "remove-pages" && isRemoved) borderClass = "border-cool-gray";

  return (
    <div className="relative">
      <div
        className={`w-16 h-20 rounded-md border overflow-hidden bg-light-gray flex items-center justify-center ${borderClass} ${
          kind === "remove-pages" && isRemoved ? "opacity-40" : ""
        }`}
      >
        <canvas ref={canvasRef} className="max-w-full max-h-full" />
        {kind === "remove-pages" && isRemoved && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full border-t-2 border-navy rotate-[-20deg]" />
          </div>
        )}
      </div>
      <span className="absolute -top-1 -left-1 bg-white border border-cool-gray rounded-full w-4 h-4 text-[9px] flex items-center justify-center text-slate-gray">
        {pageNumber}
      </span>
      {kind === "organize-pdf" && orderIdx >= 0 && (
        <span className="absolute -bottom-1 -right-1 bg-coral text-white rounded-full w-4 h-4 text-[9px] font-semibold flex items-center justify-center">
          {orderIdx + 1}
        </span>
      )}
    </div>
  );
}
