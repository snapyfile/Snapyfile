import { useCallback, useEffect, useId, useState } from "react";
import { Modal } from "./Modal";
import { StarRating } from "./StarRating";
import { DOWNLOAD_EVENT } from "../lib/download-sound";
import { submitFeedback } from "../lib/feedback-store";

/**
 * Listens for successful downloads and asks the user to rate the experience.
 * Mounted once in the site layout.
 */
export function DownloadFeedbackPrompt() {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [tool, setTool] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onDownload = (e: Event) => {
      const detail = (e as CustomEvent<{ tool?: string }>).detail;
      setTool(detail?.tool ?? "");
      setRating(0);
      setComment("");
      setDone(false);
      setError("");
      // Let the browser's own download UI settle first.
      setTimeout(() => setOpen(true), 900);
    };
    window.addEventListener(DOWNLOAD_EVENT, onDownload);
    return () => window.removeEventListener(DOWNLOAD_EVENT, onDownload);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  async function send(value: number) {
    const result = await submitFeedback({ rating: value, comment, tool });
    if (!result.ok) {
      setError(
        result.errors["rating"] ??
          result.errors["comment"] ??
          result.errors["form"] ??
          "Something went wrong.",
      );
      return;
    }
    setError("");
    setDone(true);
    setTimeout(close, 1600);
  }

  return (
    <Modal
      open={open}
      onClose={close}
      labelledById={titleId}
      title="How was your experience?"
      description="Your download is ready. Rate SnapyFile in one tap."
    >
      {done ? (
        <div role="status" className="flex flex-col items-center text-center py-6 gap-2">
          <span
            className="material-symbols-outlined text-coral"
            style={{ fontSize: 44 }}
            aria-hidden="true"
          >
            check_circle
          </span>
          <p className="font-headline-md text-headline-md text-navy font-bold">Thanks for the feedback!</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <StarRating
            value={rating}
            onChange={(v) => {
              setRating(v);
              send(v);
            }}
            size={38}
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
            rows={3}
            placeholder="Anything we could do better? (optional)"
            aria-label="Optional feedback comment"
            className="w-full p-4 rounded-xl bg-white border border-cool-gray text-navy placeholder:text-slate-gray/70 focus:border-coral focus:ring-2 focus:ring-coral/30 transition-all duration-200 outline-none font-body-md text-body-md resize-none"
          />
          <div className="flex w-full gap-3">
            <button
              type="button"
              onClick={close}
              className="flex-1 h-12 rounded-xl border border-cool-gray text-navy font-label-md text-label-md font-semibold hover:bg-light-gray transition-colors"
            >
              Not now
            </button>
            <button
              type="button"
              onClick={() => send(rating)}
              className="flex-1 h-12 rounded-xl bg-coral hover:bg-coral-hover text-white font-label-md text-label-md font-semibold transition-colors active:scale-[0.98]"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
