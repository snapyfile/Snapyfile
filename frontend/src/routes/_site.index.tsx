import { Link, createFileRoute } from "@tanstack/react-router";
import { ALL_TOOLS } from "../lib/tools";
import { DecorBackground } from "../components/DecorBackground";
import { ToolSearchBar } from "../components/ToolSearchBar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";


const POPULAR_SLUGS = [
  "merge-pdf",
  "split-pdf",
  "compress-pdf",
  "word-to-pdf",
  "pdf-to-word",
  "image-to-pdf",
  "pdf-to-image",
  "protect-pdf",
];

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "SnapyFile | Every file tool you need, in one place." },
      {
        name: "description",
        content:
          "Convert Word, PDF, and Excel files fast and free. The simplest way to convert your documents.",
      },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "SnapyFile | Every file tool you need, in one place." },
      {
        property: "og:description",
        content: "Convert Word, PDF, and Excel files fast and free.",
      },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const bySlug = new Map(ALL_TOOLS.map((t) => [t.slug, t]));
  const popularTools = POPULAR_SLUGS.map((s) => bySlug.get(s)).filter(
    (t): t is (typeof ALL_TOOLS)[number] => Boolean(t),
  );

  return (
    <>
      {/* Hero */}
      <section className="relative isolate px-margin-mobile md:px-margin-desktop pt-sm pb-md md:pt-24 md:pb-28">
        <DecorBackground variant="hero" />
        <div className="max-w-3xl mx-auto text-center space-y-md">
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-sm">
            Your files, sorted in seconds.
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto">
            SnapyFile gives you free, fast tools to convert, merge, split and compress PDFs and
            documents, right in your browser, with nothing stored and no sign-up needed.
          </p>
          <div className="pt-xs">
            <ToolSearchBar />
          </div>
          <div className="flex justify-center pt-xs">
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 bg-coral hover:bg-coral-hover text-white px-8 py-3.5 rounded-full font-label-md text-label-md font-semibold shadow-md active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Explore Tools
              <span className="material-symbols-outlined" style={{ fontSize: 20 }} aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </div>
        </div>
      </section>


      {/* Popular Tools */}
      <section className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop pt-md md:pt-xl pb-xl">

        <div className="text-center mb-md md:mb-lg">

          <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold mb-xs">
            Popular Tools
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            The most-used SnapyFile tools, one click away.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-md">
          {popularTools.map((tool) => {
            const cardInner = (
              <>
                <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-lg bg-primary/5 group-hover:bg-primary/10 flex items-center justify-center text-coral mb-3 sm:mb-md transition-colors">
                  <span className="material-symbols-outlined text-[22px] sm:text-[28px]" aria-hidden="true">
                    {tool.icon}
                  </span>
                </div>
                <h3 className="font-headline-md text-[16px] leading-snug sm:text-headline-md font-bold text-on-surface mb-1 line-clamp-2">
                  {tool.title}
                </h3>
                <p className="font-body-md text-[13px] leading-snug sm:text-body-md text-on-surface-variant line-clamp-2">
                  {tool.cardDescription}
                </p>
              </>
            );
            const cardClass =
              "group bg-white border border-outline-variant/20 rounded-xl p-3.5 sm:p-md flex flex-col items-start text-left shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl active:scale-[0.98] min-h-[132px] sm:min-h-[168px] h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

            return (
              <Link
                key={tool.slug}
                to="/tools/$slug"
                params={{ slug: tool.slug }}
                className={cardClass}
              >
                {cardInner}
              </Link>
            );
          })}
        </div>
        <div className="mt-lg flex justify-center">
          <Link
            to="/tools"
            className="inline-flex items-center gap-2 bg-coral hover:bg-coral-hover text-white px-8 py-3 rounded-full font-label-md text-label-md font-semibold shadow-md active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            View All Tools
            <span className="material-symbols-outlined" style={{ fontSize: 20 }} aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>
      </section>

      {/* Value Proposition Ticker */}
      <section className="bg-white py-3 md:py-4 border-y border-cool-gray overflow-hidden">
        <div
          className="snapy-marquee-viewport w-full overflow-hidden"
          aria-label="Safe. Secure. Fast. Cloud Processing. 256-bit Encryption. No Sign-Up Needed."
        >
          <div className="snapy-marquee">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center shrink-0" aria-hidden={copy === 1}>
                {TRUST_TAGS.map((v) => (
                  <div key={v.label} className="flex items-center gap-xs px-5 md:px-8 shrink-0">
                    <span
                      className="material-symbols-outlined text-coral"
                      style={{ fontSize: 24 }}
                      aria-hidden="true"
                    >
                      {v.icon}
                    </span>
                    <span
                      className="font-label-md text-label-md text-navy font-semibold whitespace-nowrap"
                      style={{ fontSize: 16 }}
                    >
                      {v.label}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Reviews */}
      <section className="bg-transparent border-y border-cool-gray py-xl">
        <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop">
          <div className="text-center mb-lg">
            <h2 className="font-headline-lg text-headline-lg text-navy mb-xs">
              Loved by thousands of users
            </h2>
            <p className="font-body-md text-body-md text-slate-gray">
              Here's what people are saying about SnapyFile.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-md">
          {REVIEWS.map((r) => (
            <div
              key={r.name}
              className="bg-[#070F2A] border border-coral/30 rounded-xl p-md flex flex-col gap-3 shadow-lg"
            >
              <div className="flex gap-0.5 text-coral" role="img" aria-label="Rated 5 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="material-symbols-outlined" style={{ fontSize: 20, fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
                    star
                  </span>
                ))}
              </div>
              <p className="font-body-md text-body-md text-white/90 leading-relaxed">
                “{r.quote}”
              </p>
              <div className="mt-auto pt-2 border-t border-coral/25">
                <p className="font-label-md text-label-md text-white font-semibold">{r.name}</p>
              </div>
            </div>
          ))}
        </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto w-full px-margin-mobile md:px-margin-desktop py-xl">
        <div className="text-center mb-lg">
          <h2 className="font-headline-lg text-headline-lg text-navy font-bold mb-xs">
            Frequently asked questions
          </h2>
          <p className="font-body-md text-body-md text-slate-gray">
            Everything you might want to know before you upload a file.
          </p>
        </div>
        <Accordion type="single" collapsible className="w-full space-y-3">
          {FAQS.map((faq, i) => (
            <AccordionItem
              key={faq.q}
              value={`faq-${i}`}
              className="bg-white border border-outline-variant/20 rounded-xl px-4 shadow-soft"
            >
              <AccordionTrigger className="text-left font-label-md text-label-md font-semibold text-navy hover:text-coral hover:no-underline py-4">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="font-body-md text-body-md text-slate-gray leading-relaxed pb-4">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </>
  );
}

const TRUST_TAGS = [
  { icon: "verified_user", label: "Safe. Secure. Fast." },
  { icon: "cloud_done", label: "Cloud Processing" },
  { icon: "lock", label: "256-bit Encryption" },
  { icon: "bolt", label: "No Sign-Up Needed" },
];

const REVIEWS = [
  {
    quote: "Converted a 40-page Word doc to PDF in seconds. The formatting stayed perfect, I was really impressed.",
    name: "Ananya S.",
  },
  {
    quote: "Finally a PDF site that doesn't drown you in ads or force a signup. Merged 6 files in one go, done.",
    name: "Rahul M.",
  },
  {
    quote: "The fact that files aren't stored is the real deal for me. Fast, clean, exactly what I needed.",
    name: "Priya K.",
  },
  {
    quote: "Split, compressed, and downloaded on my phone in under a minute. UI is refreshingly simple.",
    name: "Vikram T.",
  },
];

const FAQS = [
  {
    q: "What is SnapyFile?",
    a: "SnapyFile is a free collection of online file tools. You can merge, split, compress, convert, protect and edit PDFs and documents straight from your browser, no software to install and no account to create.",
  },
  {
    q: "Is SnapyFile really free?",
    a: "Yes. Every tool on the site is free to use, with no trial period, no watermarks on your output and no sign-up wall.",
  },
  {
    q: "Are my files stored on your servers?",
    a: "No. Files are sent over an encrypted connection, processed, and discarded as soon as your result is returned. Nothing is kept in long-term storage and nothing is tied to an account.",
  },
  {
    q: "Which file types are supported?",
    a: "PDF is the core format, alongside Word, Excel and PowerPoint documents, and common image formats such as JPG, PNG and WebP. Each tool lists the exact formats it accepts on its own page.",
  },
  {
    q: "Is it safe to use SnapyFile?",
    a: "Yes. All transfers use HTTPS encryption, files are never shared with third parties, and processed files are removed immediately after the download is prepared.",
  },
  {
    q: "Do I need to create an account?",
    a: "Never. Open a tool, upload your file, and download the result, there is no registration step at any point.",
  },
];
