import { useEffect, useState } from "react";

export type ToolProgressStatus = "idle" | "loading" | "done" | "error";

const STAGES = ["Uploading", "Processing", "Ready to Download"] as const;

/**
 * Three-stage progress bar for tool pages.
 * - idle/error: hidden
 * - loading: animates Uploading -> Processing
 * - done: fills to Ready to Download
 * Resets whenever status leaves loading/done.
 */
export function ToolProgress({ status }: { status: ToolProgressStatus }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (status === "loading") {
      setStage(0);
      const t = setTimeout(() => setStage(1), 900);
      return () => clearTimeout(t);
    }
    if (status === "done") {
      setStage(2);
      return;
    }
    setStage(0);
  }, [status]);

  if (status !== "loading" && status !== "done") return null;

  const pct = stage === 0 ? 25 : stage === 1 ? 65 : 100;

  return (
    <div className="w-full" aria-live="polite">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={`${STAGES[stage]}, ${pct}%`}
        className="h-3 w-full rounded-full bg-cool-gray overflow-hidden"
      >
        <div
          className="h-full bg-coral rounded-full transition-[width] duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between gap-2 text-label-sm font-label-sm">
        {STAGES.map((label, i) => {
          const active = i === stage;
          const done = i < stage || status === "done";
          return (
            <div key={label} className="flex items-center gap-1 min-w-0">
              <span
                className={`inline-flex items-center justify-center h-4 w-4 rounded-full text-[10px] font-bold shrink-0 transition-colors ${
                  done
                    ? "bg-coral text-white"
                    : active
                      ? "bg-coral/20 text-coral border border-coral"
                      : "bg-cool-gray/60 text-slate-gray"
                }`}
                aria-hidden="true"
              >
                {done ? "✓" : i + 1}
              </span>
              <span
                className={`truncate ${
                  active || done ? "text-coral font-semibold" : "text-slate-gray"
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
