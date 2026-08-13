import { Link } from "@tanstack/react-router";
import { useState } from "react";
import wordmark from "../assets/footer-logo.webp";
import { ReviewDialog } from "./ReviewDialog";

function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M18.9 3H21.7L15.4 10.2L22.8 21H17L12.5 14.6L7.4 21H4.6L11.3 13.3L4.2 3H10.2L14.3 8.9L18.9 3ZM17.9 19.2H19.5L9.2 4.7H7.5L17.9 19.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function RedditIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="13.2" r="8.4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="8.6" cy="13.4" r="1.3" fill="currentColor" />
      <circle cx="15.4" cy="13.4" r="1.3" fill="currentColor" />
      <path
        d="M8.2 16.4C9.1 17.2 10.5 17.6 12 17.6C13.5 17.6 14.9 17.2 15.8 16.4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d="M12 8.6L12.9 4.4L16 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="16.4" cy="5" r="1.2" fill="currentColor" />
      <circle cx="12" cy="8.6" r="1.1" fill="currentColor" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function SiteFooter() {
  const [reviewOpen, setReviewOpen] = useState(false);

  const linkClass = "font-label-sm text-label-sm text-navy/90 hover:text-coral transition-colors";
  const headingClass =
    "font-label-md text-label-md text-navy font-semibold mb-3 uppercase tracking-wide";
  const actionClass =
    "inline-flex items-center gap-1.5 font-label-sm text-label-sm text-navy/90 hover:text-coral transition-colors text-left";
  const socialLinkClass =
    "inline-flex items-center gap-2 font-label-sm text-label-sm text-navy/90 hover:text-coral transition-colors";

  return (
    <footer className="w-full bg-surface-container border-t border-outline-variant/20 relative z-10">
      <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop py-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-lg">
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

          <div>
            <h3 className={headingClass}>Follow Us</h3>
            <ul className="flex flex-col gap-2">
              <li>
                <a
                  href="https://x.com/SnapyFile"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={socialLinkClass}
                >
                  <XIcon />
                  X
                </a>
              </li>
              <li>
                <a
                  href="https://www.reddit.com/user/SnapyFile/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_button"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={socialLinkClass}
                >
                  <RedditIcon />
                  Reddit
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/snapyfile?igsh=MzNheDJlMXNqNzdk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={socialLinkClass}
                >
                  <InstagramIcon />
                  Instagram
                </a>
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
