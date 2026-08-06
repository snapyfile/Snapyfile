import { Link } from "@tanstack/react-router";
import { useState } from "react";
import wordmark from "../assets/footer-logo.webp";
import { ReviewDialog } from "./ReviewDialog";

export function SiteFooter() {
  const [reviewOpen, setReviewOpen] = useState(false);

  const linkClass = "font-label-sm text-label-sm text-navy/90 hover:text-coral transition-colors";
  const headingClass =
    "font-label-md text-label-md text-navy font-semibold mb-3 uppercase tracking-wide";
  const actionClass =
    "inline-flex items-center gap-1.5 font-label-sm text-label-sm text-navy/90 hover:text-coral transition-colors text-left";

  return (
    <footer className="w-full bg-surface-container border-t border-outline-variant/20 relative z-10">
      <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop py-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-lg">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 mb-3">
              <img
                src={wordmark}
                alt="SnapyFile"
                width={264}
                height={132}
                loading="lazy"
                decoding="async"
                className="h-14 sm:h-16 w-auto rounded-md"
              />
              <span className="sr-only">SnapyFile</span>
            </Link>
            <p className="font-label-sm text-label-sm text-navy/80 leading-relaxed">
              Fast, secure, privacy-first file conversion. Files are never stored.
            </p>
          </div>

          <div>
            <h3 className={headingClass}>Tools</h3>
            <ul className="flex flex-col gap-2">
              <li>
                <Link to="/tools" className={linkClass}>
                  All tools
                </Link>
              </li>
              <li>
                <Link to="/tools/merge-pdf" className={linkClass}>
                  Merge PDF
                </Link>
              </li>
              <li>
                <Link to="/tools/split-pdf" className={linkClass}>
                  Split PDF
                </Link>
              </li>
              <li>
                <Link to="/tools/compress-pdf" className={linkClass}>
                  Compress PDF
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={headingClass}>Company</h3>
            <ul className="flex flex-col gap-2">
              <li>
                <Link to="/blog" className={linkClass}>
                  Blog
                </Link>
              </li>
              <li>
                <Link to="/about" className={linkClass}>
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className={linkClass}>
                  Contact
                </Link>
              </li>
              <li>
                <button type="button" onClick={() => setReviewOpen(true)} className={actionClass}>
                  Write a review
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={headingClass}>Legal &amp; Security</h3>
            <ul className="flex flex-col gap-2">
              <li>
                <Link to="/security" className={linkClass}>
                  Security
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className={linkClass}>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className={linkClass}>
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-lg pt-lg border-t border-coral/20 flex flex-col items-center gap-1 text-center">
          <p className="font-label-sm text-label-sm text-navy/80">
            © {new Date().getFullYear()} SnapyFile. All rights reserved.
          </p>
          <p className="font-label-sm text-label-sm text-navy/70">
            A Product by <span className="text-navy font-medium">Raptor Systems</span>
          </p>
        </div>
      </div>

      <ReviewDialog open={reviewOpen} onClose={() => setReviewOpen(false)} />
    </footer>
  );
}
