import { Link } from "@tanstack/react-router";

export function ComingSoonPage() {
  return (
    <div className="max-w-7xl mx-auto w-full px-margin-mobile md:px-margin-desktop py-2xl">
      <div className="flex flex-col items-center text-center max-w-[36rem] mx-auto py-xl">
        <div className="w-16 h-16 rounded-full bg-cool-gray/40 text-slate-gray flex items-center justify-center mb-md">
          <span className="material-symbols-outlined" style={{ fontSize: 32 }} aria-hidden="true">
            schedule
          </span>
        </div>
        <h1 className="font-headline-lg text-headline-lg text-navy font-bold mb-2">
          This tool is coming soon
        </h1>
        <p className="font-body-md text-body-md text-slate-gray mb-lg">
          We're working on getting this feature ready. Check back soon!
        </p>
        <Link
          to="/tools"
          className="inline-flex items-center gap-2 bg-coral hover:bg-coral-hover text-white px-6 py-3 rounded-lg font-label-md text-label-md font-semibold transition-colors active:scale-95"
        >
          Back to Tools
          <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
            arrow_forward
          </span>
        </Link>
      </div>
    </div>
  );
}
