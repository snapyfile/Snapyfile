import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { SecurityBadges } from "../components/SecurityBadges";
import { absoluteUrl } from "../lib/seo-constants";
import ogImagePath from "../assets/header-logo.webp?url";

export const Route = createFileRoute("/_site/security")({
  head: () => ({
    meta: [
      { title: "Security & Privacy | SnapyFile" },
      {
        name: "description",
        content:
          "How SnapyFile protects your files: TLS/SSL encryption in transit, isolated processing, automatic file deletion, and no account or tracking of document contents.",
      },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Security & Privacy | SnapyFile" },
      {
        property: "og:description",
        content:
          "SSL protection, HTTPS encryption, secure file processing and automatic file deletion.",
      },
      { property: "og:url", content: absoluteUrl("/security") },
      { property: "og:image", content: absoluteUrl(ogImagePath) },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: absoluteUrl(ogImagePath) },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/security") }],
  }),
  component: SecurityPage,
});

const PRACTICES = [
  {
    heading: "Encrypted in transit",
    body: "Every request to SnapyFile travels over HTTPS with a valid SSL/TLS certificate and 256-bit encryption, so your file can't be read while it moves between your device and our processing servers.",
  },
  {
    heading: "Secure file processing",
    body: "Conversions run in isolated worker processes with no shared storage between users. Your document is only ever handled by the job that you started.",
  },
  {
    heading: "Automatic deletion",
    body: "Uploaded files and generated results are discarded as soon as your download is prepared. Nothing is archived, backed up, or tied to a profile.",
  },
  {
    heading: "No accounts, no profiling",
    body: "There is no sign-up, so there is no account to breach. We do not read, index, or sell the contents of your documents, and we never pass them to third parties.",
  },
  {
    heading: "Minimal analytics",
    body: "We measure anonymous page views to understand which tools are useful. Analytics never receives file names, file contents, or anything you type into a tool.",
  },
];

function SecurityPage() {
  return (
    <div className="max-w-4xl mx-auto px-margin-mobile md:px-margin-desktop py-xl">
      <header className="text-center mb-lg">
        <span
          className="material-symbols-outlined text-coral"
          style={{ fontSize: 44 }}
          aria-hidden="true"
        >
          shield
        </span>
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-navy mt-2 mb-sm">
          Security at SnapyFile
        </h1>
        <p className="font-body-lg text-body-lg text-slate-gray max-w-2xl mx-auto">
          Your documents are often personal or confidential. Here's exactly how they are protected
          when you use SnapyFile.
        </p>
      </header>

      <SecurityBadges variant="cards" />

      <div className="mt-xl flex flex-col gap-lg">
        {PRACTICES.map((p) => (
          <section key={p.heading}>
            <h2 className="font-headline-lg text-headline-lg text-navy font-bold mb-xs">
              {p.heading}
            </h2>
            <p className="font-body-md text-body-md text-slate-gray leading-relaxed">{p.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-xl flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          to="/privacy-policy"
          className="inline-flex items-center gap-2 rounded-full bg-coral hover:bg-coral-hover text-white px-7 py-3 font-label-md text-label-md font-semibold transition-colors active:scale-95"
        >
          Read the Privacy Policy
        </Link>
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 rounded-full border border-cool-gray bg-white px-7 py-3 font-label-md text-label-md font-semibold text-navy hover:border-coral hover:text-coral transition-colors"
        >
          Report a security concern
        </Link>
      </div>
    </div>
  );
}
