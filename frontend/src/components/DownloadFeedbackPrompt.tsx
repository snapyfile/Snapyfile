import { useCallback, useEffect, useRef, useState } from "react";
import { StarRating } from "./StarRating";
import { DOWNLOAD_EVENT } from "../lib/download-sound";
import { submitFeedback } from "../lib/feedback-store";

/** How long the toast stays up on its own if the user never interacts with it. */
const AUTO_DISMISS_MS = 25000;
/** How long the "thanks" state shows before the toast disappears. */
const THANKS_MS = 2200;

/**
 * Listens for successful downloads and asks the user to rate the experience.
 * Rendered as a small, non-blocking toast in the bottom-right corner rather
 * than a modal, so it never gets in the way of anything else on the page:
 * no backdrop, no focus trap, no scroll lock, and the user never has to
 * close it to keep using the site. Selecting a star only sets the rating,
 * it does not submit anything by itself, submitting requires pressing the
 * Submit button explicitly. Mounted once in the site layout.
 */
export function DownloadFeedbackPrompt() {
  const [open, setOpen] = useState(false);
  const [tool, setTool] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(
    (ref: React.MutableRefObject<ReturnType<typeof setTimeout> | null>) => {
      if (ref.current) {
        clearTimeout(ref.current);
        ref.current = null;
      }
    },
    [],
  );

  const close = useCallback(() => {
    clearTimer(dismissTimer);
    setOpen(false);
  }, [clearTimer]);

  useEffect(() => {
    const onDownload = (e: Event) => {
      const detail = (e as CustomEvent<{ tool?: string }>).detail;
      setTool(detail?.tool ?? "");
      setRating(0);
      setComment("");
      setDone(false);
      setError("");
      setBusy(false);
      clearTimer(openTimer);
      clearTimer(dismissTimer);
      // Let the browser's own download UI settle first.
      openTimer.current = setTimeout(() => {
        setOpen(true);
        dismissTimer.current = setTimeout(close, AUTO_DISMISS_MS);
      }, 900);
    };
    window.addEventListener(DOWNLOAD_EVENT, onDownload);
    return () => window.removeEventListener(DOWNLOAD_EVENT, onDownload);
  }, [close, clearTimer]);

  // Clean up any pending timers on unmount.
  useEffect(
    () => () => {
      clearTimer(openTimer);
      clearTimer(dismissTimer);
    },
    [clearTimer],
  );

  async function onSubmit() {
    if (rating < 1) {
      setError("Please select a star rating first.");
      return;
    }
    clearTimer(dismissTimer);
    setError("");
    setBusy(true);
    const result = await submitFeedback({ rating, comment, tool });
    setBusy(false);
    if (!result.ok) {
      setError(
        result.errors["rating"] ??
          result.errors["comment"] ??
          result.errors["form"] ??
          "Something went wrong.",
      );
      return;
    }
    setDone(true);
    dismissTimer.current = setTimeout(close, THANKS_MS);
  }

  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-[300px] animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div className="relative bg-surface-container-lowest border border-outline-variant/50 rounded-2xl shadow-2xl p-4">
        <button
          type="button"
          onClick={close}
          aria-label="Dismiss"
          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center text-slate-gray hover:bg-light-gray hover:text-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50"
        >
          <span className="material-symbols-outlined" style={{ fontSize: 16 }} aria-hidden="true">
            close
          </span>
        </button>

        {done ? (
          <div className="flex items-center gap-2 pr-6 py-1">
            <span
              className="material-symbols-outlined text-coral"
              style={{ fontSize: 26 }}
              aria-hidden="true"
            >
              check_circle
            </span>
            <p className="font-label-md text-label-md text-navy font-semibold">
              Thanks for the feedback!
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 pr-5">
            <div>
              <p className="font-label-md text-label-md text-navy font-semibold">
                Download complete
              </p>
              <p className="font-label-sm text-label-sm text-slate-gray">
                How did it go? <span className="text-slate-gray/80">(optional)</span>
              </p>
            </div>

            <StarRating
              value={rating}
              onChange={setRating}
              size={24}
              label="Rate your experience"
            />

            {error && (
              <p role="alert" className="font-label-sm text-label-sm text-error">
                {error}
              </p>
            )}

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={2}
              placeholder="Anything we could do better?"
              aria-label="Optional feedback comment"
              className="w-full p-2.5 rounded-lg bg-white border border-cool-gray text-navy placeholder:text-slate-gray/70 focus:border-coral focus:ring-2 focus:ring-coral/30 transition-all duration-200 outline-none font-body-md text-[13px] resize-none"
            />

            <button
              type="button"
              onClick={onSubmit}
              disabled={busy}
              className="w-full h-9 rounded-lg bg-coral hover:bg-coral-hover disabled:opacity-60 text-white font-label-sm text-label-sm font-semibold transition-colors active:scale-[0.98]"
            >
              {busy ? "Submitting…" : "Submit feedback"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
