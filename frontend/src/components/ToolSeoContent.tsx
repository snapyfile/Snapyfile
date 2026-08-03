import { Link } from "@tanstack/react-router";
import { ALL_TOOLS } from "../lib/tools";
import { getToolSeo } from "../lib/tool-seo-content";

const TITLES = new Map(ALL_TOOLS.map((t) => [t.slug, t.title]));

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-lg">
      <h2 className="font-headline-lg text-headline-lg text-navy font-bold mb-sm">{title}</h2>
      {children}
    </section>
  );
}

/**
 * SEO landing-page content rendered beneath the tool interface.
 * Purely additive, it does not alter the tool UI above it.
 */
export function ToolSeoContent({ slug }: { slug: string }) {
  const seo = getToolSeo(slug);
  if (!seo || seo.intro.length === 0) return null;

  const name = TITLES.get(slug) ?? seo.slug;

  return (
    <div className="max-w-7xl mx-auto w-full px-margin-mobile md:px-margin-desktop pb-xl">
      <div className="max-w-3xl mx-auto w-full border-t border-cool-gray/60 pt-lg">
        <Section title={`About ${name}`}>
          {seo.intro.map((p, i) => (
            <p key={i} className="font-body-md text-body-md text-slate-gray mb-sm leading-relaxed">
              {p}
            </p>
          ))}
        </Section>

        <Section title={`How to use ${name}`}>
          <ol className="space-y-3">
            {seo.steps.map((s, i) => (
              <li key={i} className="flex gap-3 font-body-md text-body-md text-slate-gray">
                <span className="shrink-0 w-7 h-7 rounded-full bg-coral/10 text-coral flex items-center justify-center font-semibold text-label-sm">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{s}</span>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="Key features">
          <ul className="grid sm:grid-cols-2 gap-2">
            {seo.features.map((f) => (
              <li key={f} className="flex gap-2 font-body-md text-body-md text-slate-gray">
                <span className="material-symbols-outlined text-coral shrink-0" style={{ fontSize: 20 }}>
                  check_circle
                </span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={`Why use SnapyFile for this`}>
          {seo.why.map((p, i) => (
            <p key={i} className="font-body-md text-body-md text-slate-gray mb-sm leading-relaxed">
              {p}
            </p>
          ))}
        </Section>

        <Section title="Common use cases">
          <ul className="space-y-2">
            {seo.useCases.map((u) => (
              <li key={u} className="flex gap-2 font-body-md text-body-md text-slate-gray">
                <span className="material-symbols-outlined text-coral shrink-0" style={{ fontSize: 20 }}>
                  arrow_right
                </span>
                <span>{u}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Privacy and security">
          <p className="font-body-md text-body-md text-slate-gray leading-relaxed">
            Your file is sent over an encrypted HTTPS connection to our processing service, converted,
            and returned straight to your browser. Files are not kept for browsing, sharing or
            training, they are removed from the processing server once your result has been produced,
            and SnapyFile never asks you to create an account to use a tool.
          </p>
        </Section>

        <Section title="Supported formats">
          <div className="rounded-xl border border-cool-gray overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-light-gray">
                <tr>
                  <th className="p-3 font-label-md text-label-md text-navy">Input</th>
                  <th className="p-3 font-label-md text-label-md text-navy">Output</th>
                </tr>
              </thead>
              <tbody>
                {seo.formats.map((f) => (
                  <tr key={`${f.input}-${f.output}`} className="border-t border-cool-gray">
                    <td className="p-3 font-body-md text-body-md text-slate-gray">{f.input}</td>
                    <td className="p-3 font-body-md text-body-md text-slate-gray">{f.output}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="Frequently asked questions">
          <div className="space-y-2">
            {seo.faqs.map((f) => (
              <details
                key={f.q}
                className="group rounded-xl border border-cool-gray bg-white p-md"
              >
                <summary className="cursor-pointer list-none font-label-md text-label-md text-navy font-semibold flex items-start justify-between gap-3">
                  {f.q}
                  <span
                    className="material-symbols-outlined text-coral shrink-0 transition-transform group-open:rotate-180"
                    style={{ fontSize: 20 }}
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </summary>
                <p className="mt-2 font-body-md text-body-md text-slate-gray leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </Section>

        {seo.related.length > 0 && (
          <Section title="Related tools">
            <div className="flex flex-wrap gap-2">
              {seo.related.map((s) => (
                <Link
                  key={s}
                  to="/tools/$slug"
                  params={{ slug: s }}
                  className="inline-flex items-center gap-2 rounded-full border border-cool-gray bg-white px-4 py-2 font-label-md text-label-md text-navy hover:border-coral hover:text-coral transition-colors"
                >
                  {TITLES.get(s) ?? s}
                </Link>
              ))}
            </div>
          </Section>
        )}

        <section className="rounded-2xl bg-light-gray border border-cool-gray p-lg text-center">
          <p className="font-body-lg text-body-lg text-navy mb-md">{seo.cta}</p>
          <Link
            to="/tools"
            className="inline-flex items-center justify-center h-12 px-6 rounded-lg bg-coral text-white font-label-md text-label-md font-semibold hover:bg-coral-hover transition-colors"
          >
            Explore all SnapyFile tools
          </Link>
        </section>
      </div>
    </div>
  );
}
