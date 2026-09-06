import { useEffect } from "react";
import { createPortal } from "react-dom";

export type DetailField = { label: string; value: React.ReactNode };

export function RowDetailModal({
  title,
  fields,
  onClose,
}: {
  title: string;
  fields: DetailField[];
  onClose: () => void;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Width/height/position are set with inline styles here, not Tailwind
  // utility classes, on purpose: the previous version (w-full max-w-lg +
  // flex centering) rendered as a collapsed ~60px sliver with text
  // wrapping one character per line in a real browser test, even though
  // the exact same class pattern works fine elsewhere in this app. Root
  // cause was inconclusive (a Tailwind class-generation quirk for this
  // specific new file, or a browser extension applying its own styling to
  // generic `[role="dialog"]` elements are both plausible). Inline styles
  // have higher CSS specificity than nearly anything that could be
  // overriding this from outside, so this sidesteps the problem instead
  // of chasing an unconfirmed root cause.
  return createPortal(
    <div
      onClick={onClose}
      role="presentation"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        backgroundColor: "rgba(11, 28, 48, 0.4)",
        backdropFilter: "blur(4px)",
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(32rem, 100%)",
          minWidth: "320px",
          maxHeight: "85vh",
          overflowY: "auto",
          backgroundColor: "var(--color-surface-container-lowest)",
          borderRadius: "1rem",
          boxShadow: "0 20px 25px -5px rgba(0,0,0,0.15), 0 8px 10px -6px rgba(0,0,0,0.1)",
          border: "1px solid var(--color-outline-variant)",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "1rem 1.5rem",
            borderBottom: "1px solid var(--color-outline-variant)",
            position: "sticky",
            top: 0,
            backgroundColor: "var(--color-surface-container-lowest)",
          }}
        >
          <h2 className="font-headline-md text-headline-md text-on-surface" style={{ margin: 0 }}>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="hover:bg-surface-container-high hover:text-on-surface transition-colors duration-200"
            style={{
              padding: "0.375rem",
              borderRadius: "999px",
              color: "var(--color-on-surface-variant)",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              display: "flex",
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 22 }}>
              close
            </span>
          </button>
        </div>
        <div
          style={{ padding: "1rem 1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          {fields.map((f) => (
            <div key={f.label}>
              <p
                className="font-label-sm text-label-sm text-on-surface-variant"
                style={{
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  marginBottom: "0.25rem",
                }}
              >
                {f.label}
              </p>
              <div
                className="font-body-md text-body-md text-on-surface"
                style={{ whiteSpace: "pre-wrap", overflowWrap: "break-word" }}
              >
                {f.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
