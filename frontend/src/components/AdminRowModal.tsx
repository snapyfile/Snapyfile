import { useEffect } from "react";

export type RowDetailField = { label: string; value: string };

/** Generic "show the full row" popup used across every admin data table
 * (Contacts, Reviews, Feedback, Bug Reports, Blog). Long text columns are
 * truncated in the table itself (fixed row height so a long message
 * doesn't blow out the whole table's layout) - clicking the row opens
 * this to show every field untruncated. Admin-only: the public site has
 * no equivalent, deliberately, since this is purely a data-review tool. */
export function AdminRowModal({
  title,
  fields,
  onClose,
}: {
  title: string;
  fields: RowDetailField[];
  onClose: () => void;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[8vh] bg-black/40 backdrop-blur-[2px] animate-[admin-fade-in_150ms_ease-out]"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="w-full max-w-xl max-h-[80vh] overflow-y-auto rounded-admin-lg border border-admin-card-border bg-admin-surface-container-lowest shadow-2xl animate-[admin-modal-in_180ms_ease-out]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="sticky top-0 flex items-center justify-between gap-3 px-5 py-4 border-b border-admin-card-border bg-admin-surface-container-lowest">
          <h2 className="font-admin-body text-admin-headline-sm text-admin-on-surface">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 grid place-items-center rounded-admin-md text-admin-on-surface-variant transition-colors hover:bg-admin-row-hover hover:text-admin-on-surface"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
              close
            </span>
          </button>
        </div>

        <div className="px-5 py-4 flex flex-col gap-4">
          {fields.map((f) => (
            <div key={f.label}>
              <p className="font-admin-body text-admin-label-sm text-admin-on-surface-variant uppercase tracking-wide mb-1">
                {f.label}
              </p>
              <p className="font-admin-body text-admin-body-md text-admin-on-surface whitespace-pre-wrap break-words">
                {f.value || "—"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
