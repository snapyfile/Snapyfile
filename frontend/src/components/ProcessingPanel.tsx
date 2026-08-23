import { ToolProgress, type ToolProgressStatus } from "./ToolProgress";

/**
 * Progress bar + processing note, grouped in one padded panel that always
 * spans the full width of its container and sits above the action button.
 */
export function ProcessingPanel({ status }: { status: ToolProgressStatus }) {
  if (status !== "loading" && status !== "done") return null;
  return (
    <div className="w-full rounded-xl border border-cool-gray bg-white/80 p-md space-y-3">
      <ToolProgress status={status} />
      {status === "loading" && (
        <p className="w-full text-center font-body-md text-body-md text-slate-gray leading-relaxed">
          This can take a few seconds, and up to a minute on the very first request if the server
          was idle.
        </p>
      )}
    </div>
  );
}
