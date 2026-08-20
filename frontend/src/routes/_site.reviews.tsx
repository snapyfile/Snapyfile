import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { StarRating } from "../components/StarRating";
import { submitReview, type ValidationErrors } from "../lib/feedback-store";
import { absoluteUrl } from "../lib/seo-constants";
import ogImagePath from "../assets/header-logo.webp?url";

export const Route = createFileRoute("/_site/reviews")({
  head: () => ({
    meta: [
      { title: "Write a Review | SnapyFile" },
      {
        name: "description",
        content: "Tell others how SnapyFile worked for you. Your review helps other users decide.",
      },
      { property: "og:title", content: "Write a review of SnapyFile" },
      {
        property: "og:description",
        content: "Share your experience with SnapyFile's free file tools.",
      },
      { property: "og:url", content: absoluteUrl("/reviews") },
      { property: "og:image", content: absoluteUrl(ogImagePath) },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: absoluteUrl(ogImagePath) },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/reviews") }],
  }),
  component: ReviewsPage,
});

function ReviewsPage() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const result = await submitReview({ name, rating, text });
    setBusy(false);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSent(true);
    setName("");
    setRating(0);
    setText("");
    setTimeout(() => setSent(false), 5000);
  }

  const inputClass =
    "w-full h-14 px-5 rounded-xl bg-white border border-cool-gray text-navy placeholder:text-slate-gray/70 focus:border-coral focus:ring-2 focus:ring-coral/30 transition-all duration-200 outline-none font-body-md text-body-md";
  const labelClass = "block font-label-md text-label-md text-navy font-semibold mb-3";

  return (
    <section className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop py-xl md:py-2xl">
      <div className="flex flex-col items-center text-center mb-lg">
        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-navy mb-xs">
          Write a review
        </h1>
        <p className="font-body-lg text-body-lg text-slate-gray max-w-2xl">
          Tell others how SnapyFile worked for you.
        </p>
      </div>

      <div className="flex justify-center">
        <div className="w-full max-w-2xl bg-light-gray border border-cool-gray rounded-2xl shadow-sm p-6 sm:p-10 md:p-12">
          {sent && (
            <div
              role="status"
              className="mb-5 p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 flex items-center gap-2"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body-md text-body-md">
                Thanks, your review has been submitted for approval.
              </span>
            </div>
          )}
          {errors["form"] && (
            <div
              role="alert"
              className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 font-body-md text-body-md"
            >
              {errors["form"]}
            </div>
          )}
          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-7">
            <div>
              <label htmlFor="review-name" className={labelClass}>
                Name
              </label>
              <input
                id="review-name"
                name="name"
                type="text"
                maxLength={200}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                aria-invalid={Boolean(errors["name"])}
                className={inputClass}
              />
              {errors["name"] && (
                <p role="alert" className="mt-1 font-label-sm text-label-sm text-error">
                  {errors["name"]}
                </p>
              )}
            </div>

            <div>
              <span className={labelClass}>Rating</span>
              <StarRating value={rating} onChange={setRating} size={32} label="Your rating" />
              {errors["rating"] && (
                <p role="alert" className="mt-1 font-label-sm text-label-sm text-error">
                  {errors["rating"]}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="review-text" className={labelClass}>
                Review <span className="text-slate-gray font-normal">(optional)</span>
              </label>
              <textarea
                id="review-text"
                name="text"
                rows={6}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="What did you use SnapyFile for, and how did it go?"
                aria-invalid={Boolean(errors["text"])}
                className="w-full p-5 rounded-xl bg-white border border-cool-gray text-navy placeholder:text-slate-gray/70 focus:border-coral focus:ring-2 focus:ring-coral/30 transition-all duration-200 outline-none font-body-md text-body-md resize-none"
              />
              {errors["text"] && (
                <p role="alert" className="mt-1 font-label-sm text-label-sm text-error">
                  {errors["text"]}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full h-14 bg-coral hover:bg-coral-hover disabled:opacity-60 text-white font-label-md text-label-md font-semibold rounded-xl shadow-sm hover:shadow-md active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2"
            >
              <span>{busy ? "Submitting…" : "Submit review"}</span>
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 20 }}
                aria-hidden="true"
              >
                rate_review
              </span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
