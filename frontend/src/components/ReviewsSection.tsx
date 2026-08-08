import { useCallback, useEffect, useState } from "react";
import { StarRating } from "./StarRating";
import { ReviewDialog } from "./ReviewDialog";
import { BugReportDialog } from "./BugReportDialog";
import { getReviews, REVIEWS_UPDATED_EVENT, type Review } from "../lib/feedback-store";

export function ReviewsSection() {
  const [userReviews, setUserReviews] = useState<Review[]>([]);
  const [open, setOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);

  const refresh = useCallback(() => {
    void getReviews(8).then(setUserReviews);
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener(REVIEWS_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(REVIEWS_UPDATED_EVENT, refresh);
  }, [refresh]);

  const reviews = userReviews;

  const average =
    reviews.reduce((sum, r) => sum + r.rating, 0) / (reviews.length || 1);

  return (
    <section className="bg-transparent border-y border-cool-gray py-xl">
      <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop">
        <div className="text-center mb-lg">
          <h2 className="font-headline-lg text-headline-lg text-navy mb-xs">
            Loved by thousands of users
          </h2>
          <p className="font-body-md text-body-md text-slate-gray">
            Here's what people are saying about SnapyFile.
          </p>
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <div className="flex items-center gap-2">
              <StarRating value={Math.round(average)} size={22} />
              <span className="font-label-md text-label-md text-navy font-semibold">
                {average.toFixed(1)} / 5
              </span>
              <span className="font-label-sm text-label-sm text-slate-gray">
                ({reviews.length} reviews)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-coral/40 bg-white px-5 py-2.5 font-label-md text-label-md font-semibold text-coral hover:bg-coral hover:text-white transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
                rate_review
              </span>
              Write a review
            </button>
            <button
              type="button"
              onClick={() => setBugOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-coral/40 bg-white px-5 py-2.5 font-label-md text-label-md font-semibold text-coral hover:bg-coral hover:text-white transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
                bug_report
              </span>
              Report a Bug
            </button>
          </div>
        </div>

        {reviews.length === 0 ? (
          <p className="text-center font-body-md text-body-md text-slate-gray py-lg">
            No reviews yet, be the first to share yours.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-md">
            {reviews.map((r) => (
              <article
                key={r.id}
                className="bg-[#070F2A] border border-coral/30 rounded-xl p-md flex flex-col gap-3 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-coral/60 hover:shadow-xl"
              >
                <StarRating value={r.rating} size={20} />
                {r.text ? (
                  <p className="font-body-md text-body-md text-white/90 leading-relaxed">
                    “{r.text}”
                  </p>
                ) : null}
                <div className="mt-auto pt-2 border-t border-coral/25">
                  <p className="font-label-md text-label-md text-white font-semibold">{r.name}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <ReviewDialog open={open} onClose={() => setOpen(false)} />
      <BugReportDialog open={bugOpen} onClose={() => setBugOpen(false)} />
    </section>
  );
}
