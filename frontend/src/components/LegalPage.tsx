import type { ReactNode } from "react";

export type LegalSection = {
  id: string;
  heading: string;
  body: ReactNode;
};

export function LegalPage({
  title,
  lastUpdated,
  intro,
  sections,
}: {
  title: string;
  lastUpdated: string;
  intro?: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop py-xl">
      <header className="max-w-3xl mb-lg">
        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-3">
          {title}
        </h1>
        <p className="font-label-md text-label-md text-slate-gray">
          Last updated: {lastUpdated}
        </p>
        {intro ? (
          <p className="mt-md font-body-md text-body-md text-on-surface leading-relaxed">
            {intro}
          </p>
        ) : null}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-lg">
        <aside className="hidden lg:block">
          <nav className="sticky top-24 bg-light-gray border border-cool-gray rounded-xl p-4">
            <p className="font-label-md text-label-md text-on-surface font-semibold mb-2 uppercase tracking-wide">
              Contents
            </p>
            <ul className="flex flex-col gap-1.5">
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="font-label-md text-label-md text-slate-gray hover:text-coral transition-colors"
                  >
                    {s.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <article className="max-w-3xl">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="mb-lg scroll-mt-24">
              <h2 className="font-headline-md text-headline-md text-on-surface mb-3">
                {s.heading}
              </h2>
              <div className="font-body-md text-body-md text-on-surface leading-relaxed space-y-3">
                {s.body}
              </div>
            </section>
          ))}

          <div className="mt-lg p-md bg-light-gray border border-cool-gray rounded-xl">
            <p className="font-label-md text-label-md text-slate-gray">
              Questions about this document? Contact us at{" "}
              <a
                href="mailto:snapyfile@gmail.com"
                className="text-coral hover:text-coral-hover font-medium"
              >
                snapyfile@gmail.com
              </a>
              .
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
