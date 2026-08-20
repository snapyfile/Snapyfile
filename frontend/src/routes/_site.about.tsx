import { Link, createFileRoute } from "@tanstack/react-router";
import { absoluteUrl } from "../lib/seo-constants";
import ogImagePath from "../assets/header-logo.webp?url";

export const Route = createFileRoute("/_site/about")({
  head: () => ({
    meta: [
      { title: "About SnapyFile | Privacy-first file conversion" },
      {
        name: "description",
        content:
          "SnapyFile provides the fastest, most reliable file conversion experience without compromising your privacy.",
      },
      { property: "og:title", content: "About SnapyFile" },
      {
        property: "og:description",
        content: "Fast, secure, privacy-first file conversion, no accounts required.",
      },
      { property: "og:url", content: absoluteUrl("/about") },
      { property: "og:image", content: absoluteUrl(ogImagePath) },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: absoluteUrl(ogImagePath) },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/about") }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop py-xl">
      <header className="text-center mb-xl">
        <span className="inline-block bg-coral/10 text-coral font-label-md text-label-md font-bold px-4 py-1 rounded-full mb-6 uppercase tracking-wide">
          Our Mission
        </span>
        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-navy mb-6">
          File management should be <span className="text-coral">Instant</span> and{" "}
          <span className="text-coral">Private</span>.
        </h1>
        <p className="font-body-lg text-body-lg text-slate-gray max-w-3xl mx-auto leading-relaxed">
          SnapyFile is a free, no-login file toolkit built around one simple idea: getting things
          done with your documents shouldn't be complicated. Just upload your file, pick what you
          want to do, and download the result.
        </p>
      </header>

      {/* Fast · Secure · Free */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-md mb-xl">
        {[
          {
            icon: "bolt",
            title: "Fast",
            desc: "Optimized workflows mean no waiting for uploads or server queues. It just works, instantly.",
          },
          {
            icon: "security",
            title: "Secure",
            desc: "Your files are processed securely and never stored, your privacy is baked in.",
          },
          {
            icon: "sentiment_very_satisfied",
            title: "Free",
            desc: "Essential file tools should be accessible to everyone. No paywall, no accounts.",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="p-lg bg-light-gray border border-cool-gray rounded-xl flex flex-col items-center text-center"
          >
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-coral mb-md shadow-sm">
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 32, fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                {f.icon}
              </span>
            </div>
            <h3 className="font-headline-md text-headline-md text-navy mb-2">{f.title}</h3>
            <p className="font-body-md text-body-md text-slate-gray">{f.desc}</p>
          </div>
        ))}
      </section>

      <section className="max-w-3xl mx-auto mb-xl space-y-lg">
        <div>
          <h2 className="font-headline-md text-headline-md text-navy mb-3">
            Why we built SnapyFile
          </h2>
          <p className="font-body-md text-body-md text-navy leading-relaxed">
            Most people don't need a PDF <em>platform</em>, they need to merge two files before a
            meeting, shrink a scan so it'll actually attach to an email, or pull a signature page
            out of a 40-page contract. These are five-minute tasks, and we think the tools for them
            should take five minutes too, not five minutes of clicking through onboarding first.
          </p>
          <p className="font-body-md text-body-md text-navy leading-relaxed mt-3">
            We built SnapyFile to get out of your way:
          </p>
          <ul className="mt-3 space-y-2 font-body-md text-body-md text-navy list-disc pl-6">
            <li>
              <strong>No login required</strong>, every tool is available the moment you land on the
              page.
            </li>
            <li>
              <strong>Fast, no-wait processing</strong>, upload your file and get your result back
              in seconds, no queues, no waiting on a desktop app to open.
            </li>
            <li>
              <strong>Automatic deletion</strong>, your file is processed on our servers over an
              encrypted connection and deleted as soon as your result is ready, nothing is kept,
              archived, or tied to an account.
            </li>
            <li>
              <strong>No clutter</strong>, a clean interface with familiar patterns, so you never
              have to guess what a button does.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-headline-md text-headline-md text-navy mb-3">
            What you can do with SnapyFile
          </h2>
          <p className="font-body-md text-body-md text-navy leading-relaxed">
            Our current toolkit covers the everyday PDF tasks people actually need:
          </p>
          <ul className="mt-3 space-y-2 font-body-md text-body-md text-navy list-disc pl-6">
            <li>Merge multiple PDFs into one</li>
            <li>Split a PDF into separate files</li>
            <li>Add page numbers</li>
            <li>Compress PDF file size</li>
            <li>Convert PDF to image and image to PDF</li>
            <li>Add or remove password protection</li>
            <li>Redact sensitive text</li>
            <li>Add watermarks</li>
          </ul>
          <p className="font-body-md text-body-md text-navy leading-relaxed mt-3">
            We're actively building toward more: Word/Excel/PowerPoint conversions, OCR, redaction,
            e-signatures, and document comparison tools are all on our roadmap.
          </p>
        </div>

        <div>
          <h2 className="font-headline-md text-headline-md text-navy mb-3">How we keep it free</h2>
          <p className="font-body-md text-body-md text-navy leading-relaxed">
            SnapyFile is supported by lightweight, non-intrusive advertising. We don't sell your
            data, and we don't require an account to monetize your usage. If we ever add optional
            paid features, the free core toolkit will stay free.
          </p>
        </div>

        <div>
          <h2 className="font-headline-md text-headline-md text-navy mb-3">Our approach</h2>
          <p className="font-body-md text-body-md text-navy leading-relaxed">
            We're a small team that believes good tools are invisible, you shouldn't have to think
            about the tool, only about the task. We'd rather ship 15 things that work perfectly than
            50 things that sort of work. As SnapyFile grows, that philosophy isn't changing.
          </p>
        </div>
      </section>

      {/* Founders */}
      <section className="mt-xl">
        <div className="mx-auto w-full max-w-2xl rounded-2xl border border-cool-gray bg-white/70 px-4 py-5 sm:px-6 sm:py-6">
          <h2 className="font-headline-md text-headline-md text-navy text-center mb-4">
            Meet the Founders
          </h2>
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              {
                initials: "DS",
                name: "Dhruvil Shitole",
                linkedin: "https://www.linkedin.com/in/dhruvil-shitole-b56b10259/",
              },
              {
                initials: "PV",
                name: "Parth Vaghela",
                linkedin: "https://www.linkedin.com/in/parth-vaghela-02a8873a4/",
              },
            ].map((founder) => (
              <a
                key={founder.name}
                href={founder.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                data-founder-card
                className="group relative flex min-h-20 w-full min-w-0 items-center gap-3 rounded-xl border border-cool-gray bg-light-gray px-4 py-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-coral hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50"
              >
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-coral/10 font-bold text-coral"
                >
                  {founder.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-label-md text-label-md font-semibold text-navy group-hover:text-coral group-hover:underline">
                    {founder.name}
                  </h3>
                  <p className="mt-0.5 font-label-sm text-label-sm text-slate-gray">Co-Founder</p>
                </div>
              </a>
            ))}
          </div>
          <p className="mt-4 text-center font-label-sm text-label-sm text-slate-gray">
            <span className="whitespace-nowrap">Get in touch:</span>{" "}
            <a
              href="mailto:snapyfile@gmail.com"
              className="text-coral hover:text-coral-hover font-medium whitespace-nowrap"
            >
              snapyfile@gmail.com
            </a>
          </p>
        </div>
      </section>

      <section className="mt-xl bg-primary-container rounded-3xl p-lg text-center text-on-primary shadow-xl">
        <h2 className="font-headline-md text-headline-md mb-md">Ready to try SnapyFile?</h2>
        <p className="font-body-lg text-body-lg mb-lg opacity-90 max-w-2xl mx-auto">
          Start converting your documents now, no registration required.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-md">
          <Link
            to="/tools"
            className="bg-surface-container-lowest text-primary px-xl py-4 rounded-lg font-bold shadow-md"
          >
            Go to converter
          </Link>
          <Link
            to="/contact"
            className="border-2 border-on-primary text-on-primary px-xl py-4 rounded-lg font-bold"
          >
            Contact us
          </Link>
        </div>
      </section>
    </div>
  );
}
