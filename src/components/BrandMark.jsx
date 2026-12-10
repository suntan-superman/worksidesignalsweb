export function BrandMark({ size = 40 }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className="brand-mark">
      <rect width="40" height="40" rx="11" fill="var(--brand-teal, #087f86)" />
      <path d="m13 15 7-7 7 7M10 22q10-11 20 0M14 28q6-7 12 0M18 33q2-3 4 0" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
