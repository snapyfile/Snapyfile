import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { ProcessingPanel } from "./ProcessingPanel";
import type { ToolConfig } from "../lib/tools";
import { playDownloadSound } from "../lib/download-sound";
import { logUsageEvent } from "../lib/usage-tracking";
import { parseApiError } from "../lib/api-error";

const MAX_SIZE_BYTES = 25 * 1024 * 1024;

type Status = "idle" | "loading" | "done" | "error";

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function hasAllowedExtension(name: string, exts: string[]) {
  const lower = name.toLowerCase();
  return exts.some((ext) => lower.endsWith(ext.toLowerCase()));
}

export function ToolConverter({ tool }: { tool: ToolConfig }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    logUsageEvent("tool_click", tool.slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool.slug]);

  const acceptCopy = tool.acceptExt.join(", ");

  function resetOutput() {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setDownloadUrl(null);
    setDownloadName("");
    setStatus("idle");
  }

  function handleFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    const f = list[0];
    resetOutput();
    setError(null);

    if (!hasAllowedExtension(f.name, tool.acceptExt)) {
      setFile(null);
      setError(`That file type isn't supported. Please upload a ${acceptCopy} file.`);
      return;
    }
    if (f.size > MAX_SIZE_BYTES) {
      setFile(null);
      setError("That file is too large. Please try a smaller one.");
      return;
    }
    setFile(f);
    logUsageEvent("file_upload", tool.slug);
  }

  function onInputChange(e: ChangeEvent<HTMLInputElement>) {
    handleFiles(e.target.files);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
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

  async function convert() {
    if (!file || status === "loading") return;
    resetOutput();
    setError(null);
    setStatus("loading");

    try {
      const fd = new FormData();
      fd.append("file", file, file.name);
      const res = await fetch(tool.endpoint, { method: "POST", body: fd });
      if (!res.ok) {
        throw new Error(await parseApiError(res, "Conversion failed"));
      }
      const blob = await res.blob();
      const typedBlob =
        blob.type && blob.type !== "application/octet-stream"
          ? blob
          : new Blob([blob], { type: tool.outputMime });
      const url = URL.createObjectURL(typedBlob);
      const base = file.name.replace(/\.[^.]+$/, "");
      setDownloadUrl(url);
      setDownloadName(`${base}.${tool.outputExt}`);
      setStatus("done");
      logUsageEvent("file_conversion", tool.slug);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(message);
      setStatus("error");
    }
  }

  return (
    <div className="max-w-3xl mx-auto w-full">
      {/* Dropzone / file card */}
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
              {tool.icon}
            </span>
          </div>
          <h3 className="font-headline-md text-headline-md text-on-surface mb-xs">
            Drop your {acceptCopy} file here
          </h3>
          <p className="text-body-md text-on-surface-variant">or click to browse</p>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept={tool.acceptAttr}
            onChange={onInputChange}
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

      {/* Action area */}
      <div className="flex flex-col items-center gap-md">
        <ProcessingPanel status={status} />

        {status !== "done" && (
          <button
            type="button"
            onClick={convert}
            disabled={!file || status === "loading"}
            className="w-full md:w-64 bg-primary text-on-primary h-[56px] rounded-lg font-label-md text-label-md font-bold shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            {status === "loading" ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-on-primary"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Converting…
              </>
            ) : (
              tool.actionLabel
            )}
          </button>
        )}

        {status === "done" && downloadUrl && (
          <div className="w-full flex flex-col items-center gap-md">
            <div className="flex items-center gap-xs text-green-600 font-label-md text-label-md">
              <span className="material-symbols-outlined" aria-hidden="true">
                check_circle
              </span>
              Conversion complete!
            </div>
            <a
              href={downloadUrl}
              download={downloadName}
              onClick={() => {
                playDownloadSound();
                logUsageEvent("file_download", tool.slug);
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
              Convert another file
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
  );
}
