type StarRatingProps = {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
  label?: string;
};

/** Interactive when `onChange` is given, otherwise a read-only rating display. */
export function StarRating({ value, onChange, size = 28, label }: StarRatingProps) {
  if (!onChange) {
    return (
      <div
        className="flex gap-0.5 text-coral"
        role="img"
        aria-label={`Rated ${value} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className="material-symbols-outlined"
            style={{
              fontSize: size,
              fontVariationSettings: i <= value ? "'FILL' 1" : "'FILL' 0",
              opacity: i <= value ? 1 : 0.35,
            }}
            aria-hidden="true"
          >
            star
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-1" role="radiogroup" aria-label={label ?? "Rating"}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i} star${i > 1 ? "s" : ""}`}
          onClick={() => onChange(i)}
          className="rounded-full p-1 text-coral transition-transform hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50"
        >
          <span
            className="material-symbols-outlined"
            style={{
              fontSize: size,
              fontVariationSettings: i <= value ? "'FILL' 1" : "'FILL' 0",
              opacity: i <= value ? 1 : 0.4,
            }}
            aria-hidden="true"
          >
            star
          </span>
        </button>
      ))}
    </div>
  );
}
