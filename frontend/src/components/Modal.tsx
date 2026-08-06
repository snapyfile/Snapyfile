import { useEffect, useRef, type ReactNode } from "react";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  labelledById: string;
};

/**
 * Small accessible modal: focus trap-lite, Escape to close, scroll lock,
 * click-outside to dismiss.
 */
export function Modal({ open, onClose, title, description, children, labelledById }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = panelRef.current?.querySelector<HTMLElement>(
      "input, textarea, select, button:not([data-close])",
    );
    first?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="absolute inset-0 bg-navy/50 backdrop-blur-[2px] animate-in fade-in duration-200" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledById}
        className="relative w-full sm:max-w-2xl max-h-[90dvh] overflow-x-hidden overflow-y-auto bg-surface-container-lowest border border-outline-variant/50 rounded-t-2xl sm:rounded-2xl shadow-2xl p-4 sm:p-7 animate-in fade-in slide-in-from-bottom-4 duration-200"
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 id={labelledById} className="font-headline-md text-headline-md text-navy font-bold">
              {title}
            </h2>
            {description && (
              <p className="font-body-md text-body-md text-slate-gray mt-1">{description}</p>
            )}
          </div>
          <button
            type="button"
            data-close
            onClick={onClose}
            aria-label="Close dialog"
            className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-slate-gray hover:bg-light-gray hover:text-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 20 }} aria-hidden="true">
              close
            </span>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
