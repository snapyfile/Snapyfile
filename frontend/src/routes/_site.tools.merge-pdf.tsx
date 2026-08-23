import { Link, createFileRoute } from "@tanstack/react-router";
import { playDownloadSound } from "../lib/download-sound";
import { ProcessingPanel } from "../components/ProcessingPanel";
import { toolHead } from "../lib/tool-seo";
import { useRef, useState, useEffect, type ChangeEvent, type DragEvent } from "react";
import { API_BASE } from "../lib/tools";
import { MAX_SIZE_BYTES, formatSize, isPdf } from "../lib/file-utils";
import { logUsageEvent } from "../lib/usage-tracking";
import { parseApiError } from "../lib/api-error";

export const Route = createFileRoute("/_site/tools/merge-pdf")({
  head: () => toolHead("merge-pdf"),
  component: MergePdfPage,
});

type Status = "idle" | "loading" | "done" | "error";
type Item = { id: string; file: File };

function MergePdfPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    logUsageEvent("tool_click", "merge-pdf");
  }, []);

  function resetOutput() {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setDownloadUrl(null);
    setStatus("idle");
  }

  function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    resetOutput();
    setError(null);
    const rejects: string[] = [];
    const accepted: Item[] = [];
    Array.from(list).forEach((f) => {
      if (!isPdf(f)) {
        rejects.push(`${f.name} isn't a PDF`);
        return;
      }
      if (f.size > MAX_SIZE_BYTES) {
        rejects.push(` is too large`);
        return;
      }
      accepted.push({ id: `${f.name}-${f.size}-${crypto.randomUUID()}`, file: f });
    });
    if (rejects.length) setError(rejects.join(" · "));
    if (accepted.length) {
      setItems((prev) => [...prev, ...accepted]);
      logUsageEvent("file_upload", "merge-pdf");
    }
  }

  function onInputChange(e: ChangeEvent<HTMLInputElement>) {
    addFiles(e.target.files);
    if (inputRef.current) inputRef.current.value = "";
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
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

  function move(index: number, delta: number) {
    setItems((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    resetOutput();
  }

  function remove(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
    resetOutput();
  }

  function clearAll() {
    setItems([]);
    setError(null);
    resetOutput();
  }

  // Native HTML5 drag-to-reorder among list items
  const dragIdRef = useRef<string | null>(null);
  function onItemDragStart(id: string) {
    dragIdRef.current = id;
  }
  function onItemDragOver(e: DragEvent<HTMLLIElement>) {
    e.preventDefault();
  }
  function onItemDrop(overId: string) {
    const dragId = dragIdRef.current;
    dragIdRef.current = null;
    if (!dragId || dragId === overId) return;
    setItems((prev) => {
      const from = prev.findIndex((i) => i.id === dragId);
      const to = prev.findIndex((i) => i.id === overId);
      if (from === -1 || to === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    resetOutput();
  }

  async function merge() {
    if (items.length < 2 || status === "loading") return;
    resetOutput();
    setError(null);
    setStatus("loading");
    try {
      const fd = new FormData();
      items.forEach((it) => fd.append("files", it.file, it.file.name));
      const res = await fetch(`${API_BASE}/api/merge-pdf`, { method: "POST", body: fd });
      if (!res.ok) {
        throw new Error(await parseApiError(res, "Merge failed"));
      }
      const blob = await res.blob();
      const typed =
        blob.type && blob.type !== "application/octet-stream"
          ? blob
          : new Blob([blob], { type: "application/pdf" });
      setDownloadUrl(URL.createObjectURL(typed));
      setStatus("done");
      logUsageEvent("file_conversion", "merge-pdf");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  const validCount = items.length;
  const canMerge = validCount >= 2 && status !== "loading";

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
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">Merge PDF</h1>
        <p className="font-body-lg text-body-lg text-on-secondary-container max-w-2xl mx-auto">
          Combine multiple PDFs into a single document, reorder them however you like.
        </p>
      </div>

      <div className="max-w-3xl mx-auto w-full">
        <div
          onClick={() => inputRef.current?.click()}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragEnter={onDragOver}
          onDragLeave={onDragLeave}
          className={`upload-dashed rounded-xl p-lg flex flex-col items-center justify-center cursor-pointer transition-all mb-md text-center ${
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
              call_merge
            </span>
          </div>
          <h3 className="font-headline-md text-headline-md text-on-surface mb-xs">
            {items.length ? "Add more PDFs" : "Drop your PDF files here"}
          </h3>
          <p className="text-body-md text-on-surface-variant">or click to browse</p>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            accept=".pdf,application/pdf"
            onChange={onInputChange}
          />
        </div>

        {items.length > 0 && (
          <div className="mb-md">
            <div className="flex justify-between items-center mb-xs">
              <p className="font-label-md text-label-md text-on-surface-variant">
                {items.length} file{items.length === 1 ? "" : "s"} · drag to reorder
              </p>
              <button
                type="button"
                onClick={clearAll}
                disabled={status === "loading"}
                className="text-error font-label-md text-label-md hover:underline disabled:opacity-50"
              >
                Clear all
              </button>
            </div>
            <ul className="space-y-xs">
              {items.map((it, idx) => (
                <li
                  key={it.id}
                  draggable
                  onDragStart={() => onItemDragStart(it.id)}
                  onDragOver={onItemDragOver}
                  onDrop={() => onItemDrop(it.id)}
                  className="p-sm bg-surface-container-lowest border border-outline-variant rounded-xl shadow-soft flex items-center gap-sm cursor-move"
                >
                  <span
                    className="material-symbols-outlined text-on-surface-variant"
                    style={{ fontSize: 20 }}
                    aria-hidden="true"
                  >
                    drag_indicator
                  </span>
                  <span className="w-6 h-6 rounded-full bg-primary-fixed text-primary flex items-center justify-center text-label-sm font-bold shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-label-md text-label-md text-on-surface truncate">
                      {it.file.name}
                    </p>
                    <p className="font-label-sm text-label-sm text-on-secondary-container">
                      {formatSize(it.file.size)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Move up"
                      onClick={() => move(idx, -1)}
                      disabled={idx === 0 || status === "loading"}
                      className="w-8 h-8 rounded hover:bg-surface-container disabled:opacity-30 flex items-center justify-center"
                    >
                      <span
                        className="material-symbols-outlined"
                        style={{ fontSize: 20 }}
                        aria-hidden="true"
                      >
                        arrow_upward
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label="Move down"
                      onClick={() => move(idx, 1)}
                      disabled={idx === items.length - 1 || status === "loading"}
                      className="w-8 h-8 rounded hover:bg-surface-container disabled:opacity-30 flex items-center justify-center"
                    >
                      <span
                        className="material-symbols-outlined"
                        style={{ fontSize: 20 }}
                        aria-hidden="true"
                      >
                        arrow_downward
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label="Remove"
                      onClick={() => remove(it.id)}
                      disabled={status === "loading"}
                      className="w-8 h-8 rounded hover:bg-error-container text-error disabled:opacity-30 flex items-center justify-center"
                    >
                      <span
                        className="material-symbols-outlined"
                        style={{ fontSize: 20 }}
                        aria-hidden="true"
                      >
                        close
                      </span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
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
              onClick={merge}
              disabled={!canMerge}
              className="w-full md:w-64 bg-primary text-on-primary h-[56px] rounded-lg font-label-md text-label-md font-bold shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {status === "loading" ? (
                <>
                  <Spinner />
                  Merging…
                </>
              ) : (
                "Merge PDFs"
              )}
            </button>
          )}

          {status === "done" && downloadUrl && (
            <div className="w-full flex flex-col items-center gap-md">
              <div className="flex items-center gap-xs text-green-600 font-label-md text-label-md">
                <span className="material-symbols-outlined" aria-hidden="true">
                  check_circle
                </span>
                Merge complete!
              </div>
              <a
                href={downloadUrl}
                download="merged.pdf"
                onClick={() => {
                  playDownloadSound();
                  logUsageEvent("file_download", "merge-pdf");
                }}
                className="w-full md:w-64 bg-green-600 text-white h-[56px] rounded-lg font-label-md text-label-md font-bold shadow-lg hover:bg-green-700 active:scale-95 transition-all flex items-center justify-center gap-xs"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  download
                </span>
                Download merged PDF
              </a>
              <button
                type="button"
                onClick={clearAll}
                className="font-label-md text-label-md text-primary hover:underline"
              >
                Start over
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
