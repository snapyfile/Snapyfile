import { Link, createFileRoute } from "@tanstack/react-router";
import { ProcessingPanel } from "../components/ProcessingPanel";
import { toolHead } from "../lib/tool-seo";
import { useRef, useState, useEffect, type ChangeEvent, type DragEvent } from "react";
import { API_BASE } from "../lib/tools";
import { MAX_SIZE_BYTES, formatSize, isPdf } from "../lib/file-utils";
import { playDownloadSound } from "../lib/download-sound";
import { logUsageEvent } from "../lib/usage-tracking";
import { parseApiError } from "../lib/api-error";

export const Route = createFileRoute("/_site/tools/split-pdf")({
  head: () => toolHead("split-pdf"),
  component: SplitPdfPage,
});

type Status = "idle" | "loading" | "done" | "error";

function SplitPdfPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [start, setStart] = useState<string>("1");
  const [end, setEnd] = useState<string>("1");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    logUsageEvent("tool_click", "split-pdf");
  }, []);

  function resetOutput() {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setDownloadUrl(null);
    setStatus("idle");
  }

  function handleFile(list: FileList | null) {
    if (!list || list.length === 0) return;
    const f = list[0];
    resetOutput();
    setError(null);
    if (!isPdf(f)) {
      setFile(null);
      setError("That file type isn't supported. Please upload a .pdf file.");
      return;
    }
    if (f.size > MAX_SIZE_BYTES) {
      setFile(null);
      setError("That file is too large. Please try a smaller one.");
      return;
    }
    setFile(f);
    logUsageEvent("file_upload", "split-pdf");
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFile(e.dataTransfer.files);
  }
  function onDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }
  function onDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function removeFile() {
    setFile(null);
    setError(null);
    resetOutput();
    if (inputRef.current) inputRef.current.value = "";
  }

  async function extract() {
    if (!file || status === "loading") return;
    const s = parseInt(start, 10);
    const e = parseInt(end, 10);
    if (!Number.isFinite(s) || !Number.isFinite(e) || s < 1 || e < s) {
      setError("Enter a valid page range (From ≥ 1 and To ≥ From).");
      return;
    }
    resetOutput();
    setError(null);
    setStatus("loading");
    try {
      const fd = new FormData();
      fd.append("file", file, file.name);
      fd.append("start_page", String(s));
      fd.append("end_page", String(e));
      const res = await fetch(`${API_BASE}/api/split-pdf`, { method: "POST", body: fd });
      if (!res.ok) {
        throw new Error(await parseApiError(res, "Split failed"));
      }
      const blob = await res.blob();
      const typed =
        blob.type && blob.type !== "application/octet-stream"
          ? blob
          : new Blob([blob], { type: "application/pdf" });
      setDownloadUrl(URL.createObjectURL(typed));
      setStatus("done");
      logUsageEvent("file_conversion", "split-pdf");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  const base = file?.name.replace(/\.[^.]+$/, "") ?? "extracted";
  const downloadName = `${base}_pages_${start}-${end}.pdf`;

  return (
    <div className="max-w-7xl mx-auto w-full px-margin-mobile md:px-margin-desktop py-md">
      <nav className="mb-md">
        <Link
          to="/tools"
          className="inline-flex items-center gap-xs text-secondary hover:text-primary transition-colors font-label-md text-label-md"
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
            arrow_back
          </span>
          Back to all tools
        </Link>
      </nav>

      <div className="text-center mb-lg">
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">Split PDF</h1>
        <p className="font-body-lg text-body-lg text-on-secondary-container max-w-2xl mx-auto">
          Extract a range of pages from a PDF into a new file.
        </p>
      </div>

      <div className="max-w-3xl mx-auto w-full">
        {!file ? (
          <div
            onClick={() => inputRef.current?.click()}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragEnter={onDragOver}
            onDragLeave={onDragLeave}
            className={`upload-dashed rounded-xl p-xl flex flex-col items-center justify-center cursor-pointer transition-all mb-md text-center ${
              isDragging
                ? "bg-primary/5 scale-[1.01]"
                : "bg-surface-container-low hover:bg-surface-container"
            }`}
          >
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-md">
              <span
                className="material-symbols-outlined text-primary"
                style={{ fontSize: 40 }}
                aria-hidden="true"
              >
                content_cut
              </span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-xs">
              Drop your .pdf file here
            </h3>
            <p className="text-body-md text-on-surface-variant">or click to browse</p>
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              accept=".pdf,application/pdf"
              onChange={(e: ChangeEvent<HTMLInputElement>) => handleFile(e.target.files)}
            />
          </div>
        ) : (
          <div className="mb-md p-md bg-surface-container-lowest border border-outline-variant rounded-xl shadow-soft flex items-center justify-between gap-md">
            <div className="flex items-center gap-md min-w-0">
              <div className="w-10 h-10 bg-surface-container-high rounded flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-secondary" aria-hidden="true">
                  draft
                </span>
              </div>
              <div className="min-w-0">
                <p className="font-label-md text-label-md text-on-surface truncate">{file.name}</p>
                <p className="font-label-sm text-label-sm text-on-secondary-container">
                  {formatSize(file.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={removeFile}
              disabled={status === "loading"}
              className="text-error font-label-md text-label-md hover:underline disabled:opacity-50"
            >
              Remove
            </button>
          </div>
        )}

        {file && (
          <div className="mb-md grid grid-cols-2 gap-md">
            <label className="flex flex-col gap-1">
              <span className="font-label-md text-label-md text-on-surface-variant">From page</span>
              <input
                type="number"
                min={1}
                value={start}
                onChange={(e) => {
                  setStart(e.target.value);
                  resetOutput();
                }}
                className="h-12 px-md rounded-lg border border-outline-variant bg-surface-container-lowest focus:outline-none focus:border-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label-md text-label-md text-on-surface-variant">To page</span>
              <input
                type="number"
                min={1}
                value={end}
                onChange={(e) => {
                  setEnd(e.target.value);
                  resetOutput();
                }}
                className="h-12 px-md rounded-lg border border-outline-variant bg-surface-container-lowest focus:outline-none focus:border-primary"
              />
            </label>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-md p-md rounded-lg bg-error-container text-on-error-container border border-error/20 flex items-start gap-xs"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 20 }} aria-hidden="true">
              error
            </span>
            <p className="font-body-md text-body-md">{error}</p>
          </div>
        )}

        <div className="flex flex-col items-center gap-md">
          <ProcessingPanel status={status} />

          {status !== "done" && (
            <button
              type="button"
              onClick={extract}
              disabled={!file || status === "loading"}
              className="w-full md:w-64 bg-primary text-on-primary h-[56px] rounded-lg font-label-md text-label-md font-bold shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {status === "loading" ? (
                <>
                  <Spinner />
                  Extracting…
                </>
              ) : (
                "Extract Pages"
              )}
            </button>
          )}

          {status === "done" && downloadUrl && (
            <div className="w-full flex flex-col items-center gap-md">
              <div className="flex items-center gap-xs text-green-600 font-label-md text-label-md">
                <span className="material-symbols-outlined" aria-hidden="true">
                  check_circle
                </span>
                Extraction complete!
              </div>
              <a
                href={downloadUrl}
                download={downloadName}
                onClick={() => {
                  playDownloadSound();
                  logUsageEvent("file_download", "split-pdf");
                }}
                className="w-full md:w-64 bg-green-600 text-white h-[56px] rounded-lg font-label-md text-label-md font-bold shadow-lg hover:bg-green-700 active:scale-95 transition-all flex items-center justify-center gap-xs"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  download
                </span>
                Download result
              </a>
              <button
                type="button"
                onClick={removeFile}
                className="font-label-md text-label-md text-primary hover:underline"
              >
                Extract another range
              </button>
            </div>
          )}

          {status !== "done" && (
            <p className="font-label-sm text-label-sm text-on-secondary-container">
              Files are never stored, everything runs securely.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="animate-spin h-5 w-5"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
