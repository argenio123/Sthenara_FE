/** One star outline; filled when `on`. */
export function Star({ on, className = "h-5 w-5" }: { on: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M12 2.8l2.83 5.73 6.32.92-4.57 4.46 1.08 6.3L12 17.24l-5.66 2.97 1.08-6.3L2.85 9.45l6.32-.92L12 2.8z"
        fill={on ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A 1–5 star rating for reading. Screen readers hear "4 out of 5 stars". */
export function Stars({ rating, className = "h-5 w-5" }: { rating: number; className?: string }) {
  const full = Math.round(rating);
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex gap-0.5 text-terrace">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} on={n <= full} className={className} />
      ))}
    </span>
  );
}
