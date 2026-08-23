const BADGES = [
  { icon: "lock", label: "SSL secured", detail: "Every request runs over TLS." },
  { icon: "encrypted", label: "HTTPS encryption", detail: "256-bit in transit encryption." },
  { icon: "shield", label: "Secure processing", detail: "Isolated conversion workers." },
  { icon: "delete_sweep", label: "Auto file deletion", detail: "Files removed after processing." },
  {
    icon: "visibility_off",
    label: "No tracking of files",
    detail: "We never read your documents.",
  },
];

/**
 * Compact security trust strip. `variant="compact"` is used in the footer,
 * `variant="cards"` on the Security and Privacy pages.
 */
export function SecurityBadges({ variant = "compact" }: { variant?: "compact" | "cards" }) {
  if (variant === "compact") {
    return (
      <ul className="flex flex-wrap justify-center gap-2">
        {BADGES.map((b) => (
          <li
            key={b.label}
            className="inline-flex items-center gap-1.5 rounded-full border border-cool-gray bg-white/70 px-3 py-1.5"
          >
            <span
              className="material-symbols-outlined text-coral"
              style={{ fontSize: 16 }}
              aria-hidden="true"
            >
              {b.icon}
            </span>
            <span className="font-label-sm text-label-sm text-navy font-semibold">{b.label}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-md">
      {BADGES.map((b) => (
        <li
          key={b.label}
          className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-md shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-coral/50 hover:shadow-lg"
        >
          <span
            className="material-symbols-outlined text-coral"
            style={{ fontSize: 26 }}
            aria-hidden="true"
          >
            {b.icon}
          </span>
          <h3 className="font-headline-md text-headline-md text-navy font-bold mt-2 mb-1">
            {b.label}
          </h3>
          <p className="font-body-md text-body-md text-slate-gray">{b.detail}</p>
        </li>
      ))}
    </ul>
  );
}
