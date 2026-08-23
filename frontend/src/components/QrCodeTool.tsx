import { useEffect, useState, type FormEvent } from "react";
import { ProcessingPanel } from "./ProcessingPanel";
import { Link } from "@tanstack/react-router";
import { API_BASE } from "../lib/tools";
import { playDownloadSound } from "../lib/download-sound";
import { logUsageEvent } from "../lib/usage-tracking";
import { parseApiError } from "../lib/api-error";

const TOOL_SLUG = "qr-code-generator";

type Status = "idle" | "loading" | "done" | "error";

export function QrCodeTool() {
  const [text, setText] = useState("");
  const [fill, setFill] = useState("#070F2A");
  const [back, setBack] = useState("#FFFFFF");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  useEffect(() => {
    logUsageEvent("tool_click", TOOL_SLUG);
  }, []);

  function reset() {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setDownloadUrl(null);
    setStatus("idle");
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!text.trim() || status === "loading") return;
    reset();
    setError(null);
    setStatus("loading");
    try {
      const fd = new FormData();
      fd.set("data", text.trim());
      fd.set("fill_color", fill);
      fd.set("back_color", back);
      const res = await fetch(`${API_BASE}/api/generate-qr`, { method: "POST", body: fd });
      if (!res.ok) {
        throw new Error(await parseApiError(res));
      }
      const blob = await res.blob();
      const typed =
        blob.type && blob.type !== "application/octet-stream"
          ? blob
          : new Blob([blob], { type: "image/png" });
      setDownloadUrl(URL.createObjectURL(typed));
      setStatus("done");
      logUsageEvent("file_conversion", TOOL_SLUG);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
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
        <h1 className="font-headline-lg text-headline-lg text-navy mb-2">QR Code Generator</h1>
        <p className="font-body-lg text-body-lg text-slate-gray">
          Generate a QR code from any text or URL, instantly downloadable as a PNG.
        </p>
      </header>

      <form onSubmit={onSubmit} className="max-w-2xl mx-auto w-full space-y-md">
        <div>
          <label
            htmlFor="qr-text"
            className="block font-label-md text-label-md font-semibold text-navy mb-2"
          >
            Text or URL
          </label>
          <textarea
            id="qr-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="https://example.com"
            rows={3}
            required
            className="w-full px-4 py-3 rounded-lg border border-cool-gray bg-white text-navy placeholder:text-slate-gray focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/20 transition-colors resize-y"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <div>
            <label
              htmlFor="qr-fill"
              className="block font-label-md text-label-md font-semibold text-navy mb-2"
            >
              Code colour
            </label>
            <input
              id="qr-fill"
              type="color"
              value={fill}
              onChange={(e) => setFill(e.target.value)}
              className="w-full h-12 rounded-lg border border-cool-gray bg-white p-1 cursor-pointer"
            />
          </div>
          <div>
            <label
              htmlFor="qr-back"
              className="block font-label-md text-label-md font-semibold text-navy mb-2"
            >
              Background colour
            </label>
            <input
              id="qr-back"
              type="color"
              value={back}
              onChange={(e) => setBack(e.target.value)}
              className="w-full h-12 rounded-lg border border-cool-gray bg-white p-1 cursor-pointer"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-md rounded-lg bg-coral/10 text-navy border border-coral/30 flex items-start gap-xs"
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

        <div className="flex flex-col items-center gap-md pt-md">
          <ProcessingPanel status={status} />
          {status !== "done" && (
            <button
              type="submit"
              disabled={!text.trim() || status === "loading"}
              className="w-full md:w-72 bg-coral text-white h-[56px] rounded-lg font-label-md text-label-md font-semibold shadow-sm hover:bg-coral-hover active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {status === "loading" ? "Generating…" : "Generate QR Code"}
            </button>
          )}

          {status === "done" && downloadUrl && (
            <div className="w-full flex flex-col items-center gap-md">
              <img
                src={downloadUrl}
                alt="Generated QR code"
                className="w-64 h-64 border border-cool-gray rounded-lg bg-white p-2"
              />
              <a
                href={downloadUrl}
                download="qr-code.png"
                onClick={() => {
                  playDownloadSound();
                  logUsageEvent("file_download", TOOL_SLUG);
                }}
                className="w-full md:w-72 bg-coral text-white h-[56px] rounded-lg font-label-md text-label-md font-semibold shadow-sm hover:bg-coral-hover active:scale-95 transition-all flex items-center justify-center gap-xs"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  download
                </span>
                Download PNG
              </a>
              <button
                type="button"
                onClick={reset}
                className="font-label-md text-label-md text-coral hover:underline"
              >
                Generate another
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
