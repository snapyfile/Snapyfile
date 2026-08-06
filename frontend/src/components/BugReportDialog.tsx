import { useEffect, useId, useState } from "react";
import { Modal } from "./Modal";
import { detectDevice, submitBugReport, type ValidationErrors } from "../lib/feedback-store";

const fieldClass =
  "w-full h-12 px-4 rounded-xl bg-white border border-cool-gray text-navy placeholder:text-slate-gray/70 focus:border-coral focus:ring-2 focus:ring-coral/30 transition-all duration-200 outline-none font-body-md text-body-md";
const labelClass = "block font-label-md text-label-md text-navy font-semibold mb-2";

export function BugReportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleId = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [screenshot, setScreenshot] = useState<string>("");
  const [device, setDevice] = useState("");
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (open && !device) setDevice(detectDevice());
  }, [open, device]);

  function close() {
    onClose();
    setTimeout(() => {
      setName("");
      setEmail("");
      setTitle("");
      setDescription("");
      setScreenshot("");
      setErrors({});
      setDone(false);
      setBusy(false);
    }, 250);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const result = submitBugReport({
      name,
      email,
      title,
      description,
      screenshotName: screenshot,
      device,
    });
    setBusy(false);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setDone(true);
    setTimeout(close, 2000);
  }

  const err = (key: string) =>
    errors[key] ? (
      <p role="alert" className="mt-1 font-label-sm text-label-sm text-error">
        {errors[key]}
      </p>
    ) : null;

  return (
    <Modal
      open={open}
      onClose={close}
      labelledById={titleId}
      title="Report a bug"
      description="Something broken? Send us the details and we'll take a look."
    >
      {done ? (
        <div role="status" className="flex flex-col items-center text-center py-6 gap-2">
          <span
            className="material-symbols-outlined text-coral"
            style={{ fontSize: 44 }}
            aria-hidden="true"
          >
            check_circle
          </span>
          <p className="font-headline-md text-headline-md text-navy font-bold">Report received</p>
          <p className="font-body-md text-body-md text-slate-gray">
            Thanks for helping us make SnapyFile better.
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          {errors["form"] && (
            <p role="alert" className="font-body-md text-body-md text-error">
              {errors["form"]}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={`${titleId}-name`} className={labelClass}>
                Name
              </label>
              <input
                id={`${titleId}-name`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                placeholder="Your name"
                aria-invalid={Boolean(errors["name"])}
                className={fieldClass}
              />
              {err("name")}
            </div>
            <div>
              <label htmlFor={`${titleId}-email`} className={labelClass}>
                Email
              </label>
              <input
                id={`${titleId}-email`}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={255}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors["email"])}
                className={fieldClass}
              />
              {err("email")}
            </div>
          </div>

          <div>
            <label htmlFor={`${titleId}-title`} className={labelClass}>
              Issue title
            </label>
            <input
              id={`${titleId}-title`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              placeholder="Merge PDF fails on large files"
              aria-invalid={Boolean(errors["title"])}
              className={fieldClass}
            />
            {err("title")}
          </div>

          <div>
            <label htmlFor={`${titleId}-desc`} className={labelClass}>
              Description
            </label>
            <textarea
              id={`${titleId}-desc`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              rows={4}
              placeholder="What did you do, what did you expect, and what happened instead?"
              aria-invalid={Boolean(errors["description"])}
              className="w-full p-4 rounded-xl bg-white border border-cool-gray text-navy placeholder:text-slate-gray/70 focus:border-coral focus:ring-2 focus:ring-coral/30 transition-all duration-200 outline-none font-body-md text-body-md resize-none"
            />
            {err("description")}
          </div>

          <div>
            <label htmlFor={`${titleId}-shot`} className={labelClass}>
              Screenshot <span className="text-slate-gray font-normal">(optional)</span>
            </label>
            <input
              id={`${titleId}-shot`}
              type="file"
              accept="image/*"
              onChange={(e) => setScreenshot(e.target.files?.[0]?.name ?? "")}
              className="w-full font-body-md text-body-md text-slate-gray file:mr-3 file:px-4 file:py-2.5 file:rounded-xl file:border-0 file:bg-light-gray file:text-navy file:font-semibold hover:file:bg-cool-gray/40 file:cursor-pointer"
            />
            {screenshot && (
              <p className="mt-1 font-label-sm text-label-sm text-slate-gray">
                Attached: {screenshot}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={`${titleId}-device`} className={labelClass}>
              Device / Browser
            </label>
            <input
              id={`${titleId}-device`}
              value={device}
              onChange={(e) => setDevice(e.target.value)}
              maxLength={200}
              placeholder="e.g. iPhone 14, Safari 17"
              aria-invalid={Boolean(errors["device"])}
              className={fieldClass}
            />
            {err("device")}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full h-12 bg-coral hover:bg-coral-hover disabled:opacity-60 text-white font-label-md text-label-md font-semibold rounded-xl transition-all duration-200 active:scale-[0.98]"
          >
            {busy ? "Sending…" : "Send report"}
          </button>
        </form>
      )}
    </Modal>
  );
}
