import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { ProcessingPanel } from "./ProcessingPanel";
import { Link } from "@tanstack/react-router";
import { playDownloadSound } from "../lib/download-sound";
import { logUsageEvent, slugFromEndpoint } from "../lib/usage-tracking";
import { parseApiError } from "../lib/api-error";

const MAX_SIZE_BYTES = 25 * 1024 * 1024;

type Status = "idle" | "loading" | "done" | "error";

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export type PdfActionToolProps = {
  title: string;
  description: string;
  icon: string;
  actionLabel: string;
  endpoint: string;
  outputExt?: string;
  outputMime?: string;
  /** Rendered after a file is selected, before the submit button. */
  extras?: ReactNode;
  /** Return an error string to block submit, or null to allow it. */
  validate?: (fd: FormData, file: File) => string | null;
  preview?: (file: File, values: Record<string, string>) => ReactNode;
};

export function PdfActionTool({
  title,
  description,
  icon,
  actionLabel,
  endpoint,
  outputExt = "pdf",
  outputMime = "application/pdf",
  extras,
  validate,
  preview,
}: PdfActionToolProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const toolSlug = slugFromEndpoint(endpoint);

  useEffect(() => {
    logUsageEvent("tool_click", toolSlug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, string>>({});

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
    if (!f.name.toLowerCase().endsWith(".pdf")) {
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
    logUsageEvent("file_upload", toolSlug);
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
    if (formRef.current) formRef.current.reset();
  }

  function syncFormValues() {
    if (!formRef.current) return;
    const fd = new FormData(formRef.current);
    const values: Record<string, string> = {};
    fd.forEach((v, k) => {
      if (typeof v === "string") values[k] = v;
    });
    setFormValues(values);
  }

  useEffect(() => {
    if (file) {
      // Let the extras DOM mount with default values before reading them.
      const id = window.setTimeout(syncFormValues, 0);
      return () => window.clearTimeout(id);
    }
    setFormValues({});
  }, [file]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file || status === "loading") return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    // Ensure file is set (input inside form or add here).
    fd.set("file", file, file.name);
    if (validate) {
      const msg = validate(fd, file);
      if (msg) {
        setError(msg);
        return;
      }
    }
    resetOutput();
    setError(null);
    setStatus("loading");
    try {
      const res = await fetch(endpoint, { method: "POST", body: fd });
      if (!res.ok) {
        throw new Error(await parseApiError(res));
      }
      const blob = await res.blob();
      const typedBlob =
        blob.type && blob.type !== "application/octet-stream"
          ? blob
          : new Blob([blob], { type: outputMime });
      const url = URL.createObjectURL(typedBlob);
      const base = file.name.replace(/\.[^.]+$/, "");
      setDownloadUrl(url);
      setDownloadName(`${base}.${outputExt}`);
      setStatus("done");
      logUsageEvent("file_conversion", toolSlug);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      setError(message);
      setStatus("error");
    }
  }

  return (
    <div className="max-w-7xl mx-auto w-full px-margin-mobile md:px-margin-desktop py-lg">
      <nav className="mb-md">
        <Link
          to="/tools"
          className="inline-flex items-center gap-xs text-slate-gray hover:text-coral transition-colors font-label-md text-label-md"
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
            arrow_back
          </span>
          Back to all tools
        </Link>
      </nav>

      <header className="text-center mb-lg max-w-2xl mx-auto">
        <h1 className="font-headline-lg text-headline-lg text-navy mb-2">{title}</h1>
        <p className="font-body-lg text-body-lg text-slate-gray">{description}</p>
      </header>

      <form
        ref={formRef}
        onSubmit={onSubmit}
        onChange={syncFormValues}
        onInput={syncFormValues}
        className="max-w-2xl mx-auto w-full"
      >
        {!file ? (
          <div
            onClick={() => inputRef.current?.click()}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragEnter={onDragOver}
            onDragLeave={onDragLeave}
            className={`rounded-2xl border-2 border-dashed p-xl flex flex-col items-center justify-center cursor-pointer transition-all text-center ${
              isDragging
                ? "border-coral bg-coral/5"
                : "border-cool-gray bg-light-gray hover:border-coral hover:bg-coral/5"
            }`}
          >
            <div className="w-16 h-16 bg-white border border-cool-gray rounded-full flex items-center justify-center mb-md">
              <span
                className="material-symbols-outlined text-coral"
                style={{ fontSize: 36 }}
                aria-hidden="true"
              >
                {icon}
              </span>
            </div>
            <h3 className="font-headline-md text-headline-md text-navy mb-xs">
              Drop your PDF here
            </h3>
            <p className="font-body-md text-body-md text-slate-gray">or click to browse</p>
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              accept=".pdf,application/pdf"
              onChange={onInputChange}
            />
          </div>
        ) : (
          <>
            <div className="mb-md p-md bg-white border border-cool-gray rounded-xl flex items-center justify-between gap-md">
              <div className="flex items-center gap-md min-w-0">
                <div className="w-10 h-10 bg-coral/10 text-coral rounded flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    picture_as_pdf
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="font-label-md text-label-md text-navy truncate">{file.name}</p>
                  <p className="font-label-sm text-label-sm text-slate-gray">
                    {formatSize(file.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={removeFile}
                disabled={status === "loading"}
                className="text-coral font-label-md text-label-md hover:underline disabled:opacity-50"
              >
                Remove
              </button>
            </div>

            {extras && (
              <div className="mb-md p-md bg-light-gray border border-cool-gray rounded-xl space-y-4">
                {extras}
              </div>
            )}

            {preview && preview(file, formValues)}
          </>
        )}

        {error && (
          <div
            role="alert"
            className="mt-md p-md rounded-lg bg-coral/10 text-navy border border-coral/30 flex items-start gap-xs"
          >
            <span
              className="material-symbols-outlined text-coral"
              style={{ fontSize: 20 }}
              aria-hidden="true"
            >
              error
            </span>
            <p className="font-body-md text-body-md">{error}</p>
          </div>
        )}

        <div className="mt-lg flex flex-col items-center gap-md">
          <ProcessingPanel status={status} />

          {status !== "done" && (
            <button
              type="submit"
              disabled={!file || status === "loading"}
              className="w-full md:w-72 bg-coral text-white h-[56px] rounded-lg font-label-md text-label-md font-semibold shadow-sm hover:bg-coral-hover active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {status === "loading" ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 text-white"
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
                  Processing…
                </>
              ) : (
                actionLabel
              )}
            </button>
          )}

          {status === "done" && downloadUrl && (
            <div className="w-full flex flex-col items-center gap-md">
              <div className="flex items-center gap-xs text-green-600 font-label-md text-label-md">
                <span className="material-symbols-outlined" aria-hidden="true">
                  check_circle
                </span>
                Done!
              </div>
              <a
                href={downloadUrl}
                download={downloadName}
                onClick={() => {
                  playDownloadSound();
                  logUsageEvent("file_download", toolSlug);
                }}
                className="w-full md:w-72 bg-coral text-white h-[56px] rounded-lg font-label-md text-label-md font-semibold shadow-sm hover:bg-coral-hover active:scale-95 transition-all flex items-center justify-center gap-xs"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  download
                </span>
                Download result
              </a>
              <button
                type="button"
                onClick={removeFile}
                className="font-label-md text-label-md text-coral hover:underline"
              >
                Process another file
              </button>
            </div>
          )}

          {status !== "done" && (
            <p className="font-label-sm text-label-sm text-slate-gray">
              Files are never stored, everything runs securely.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}

/** Small labeled password input with show/hide toggle. */
export function PasswordField({
  name,
  label,
  placeholder,
  required,
  autoComplete = "off",
}: {
  name: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label
        htmlFor={name}
        className="block font-label-md text-label-md font-semibold text-navy mb-2"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={shown ? "text" : "password"}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          className="w-full h-12 px-4 pr-12 rounded-lg border border-cool-gray bg-white text-navy placeholder:text-slate-gray focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/20 transition-colors"
        />
        <button
          type="button"
          onClick={() => setShown((v) => !v)}
          aria-label={shown ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-gray hover:text-coral"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {shown ? (
              <>
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </>
            ) : (
              <>
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </>
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}
