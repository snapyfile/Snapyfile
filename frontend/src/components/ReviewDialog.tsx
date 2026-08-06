import { useId, useState } from "react";
import { Modal } from "./Modal";
import { StarRating } from "./StarRating";
import { submitReview, type ValidationErrors } from "../lib/feedback-store";

const fieldClass =
  "w-full h-12 px-4 rounded-xl bg-white border border-cool-gray text-navy placeholder:text-slate-gray/70 focus:border-coral focus:ring-2 focus:ring-coral/30 transition-all duration-200 outline-none font-body-md text-body-md";
const labelClass = "block font-label-md text-label-md text-navy font-semibold mb-2";

export function ReviewDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleId = useId();
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  function reset() {
    setName("");
    setRating(0);
    setText("");
    setErrors({});
    setDone(false);
    setBusy(false);
  }

  function close() {
    onClose();
    setTimeout(reset, 250);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const result = submitReview({ name, rating, text });
    setBusy(false);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setDone(true);
    setTimeout(close, 1800);
  }

  return (
    <Modal
      open={open}
      onClose={close}
      labelledById={titleId}
      title="Write a review"
      description="Tell others how SnapyFile worked for you."
    >
      {done ? (
        <div
          role="status"
          className="flex flex-col items-center text-center py-6 gap-2"
        >
          <span className="material-symbols-outlined text-coral" style={{ fontSize: 44 }} aria-hidden="true">
            check_circle
          </span>
          <p className="font-headline-md text-headline-md text-navy font-bold">Thank you!</p>
          <p className="font-body-md text-body-md text-slate-gray">
            Your review has been added.
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          {errors["form"] && (
            <p role="alert" className="font-body-md text-body-md text-error">
              {errors["form"]}
            </p>
          )}
          <div>
            <label htmlFor={`${titleId}-name`} className={labelClass}>
              Name
            </label>
            <input
              id={`${titleId}-name`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              placeholder="Your name"
              aria-invalid={Boolean(errors["name"])}
              className={fieldClass}
            />
            {errors["name"] && (
              <p role="alert" className="mt-1 font-label-sm text-label-sm text-error">
                {errors["name"]}
              </p>
            )}
          </div>

          <div>
            <span className={labelClass}>Rating</span>
            <StarRating value={rating} onChange={setRating} label="Your rating" />
            {errors["rating"] && (
              <p role="alert" className="mt-1 font-label-sm text-label-sm text-error">
                {errors["rating"]}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={`${titleId}-text`} className={labelClass}>
              Review
            </label>
            <textarea
              id={`${titleId}-text`}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={600}
              rows={4}
              placeholder="What did you use SnapyFile for, and how did it go?"
              aria-invalid={Boolean(errors["text"])}
              className="w-full p-4 rounded-xl bg-white border border-cool-gray text-navy placeholder:text-slate-gray/70 focus:border-coral focus:ring-2 focus:ring-coral/30 transition-all duration-200 outline-none font-body-md text-body-md resize-none"
            />
            <div className="flex justify-between items-start gap-2 mt-1">
              <span role="alert" className="font-label-sm text-label-sm text-error">
                {errors["text"] ?? ""}
              </span>
              <span className="font-label-sm text-label-sm text-slate-gray shrink-0">
                {text.length}/600
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full h-12 bg-coral hover:bg-coral-hover disabled:opacity-60 text-white font-label-md text-label-md font-semibold rounded-xl transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {busy ? "Submitting…" : "Submit review"}
          </button>
        </form>
      )}
    </Modal>
  );
}
