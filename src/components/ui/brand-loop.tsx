import { cn } from './cn';

/**
 * The gold loop from the Forever Life mark drawn as a single hairline — the
 * brand's signature motif (ELITE card, hero). Decorative only.
 */
export function BrandLoop({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 220"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={cn('pointer-events-none text-gold', className)}
    >
      <path
        d="M236 112C204 66 158 24 104 24C52 24 18 62 18 108C18 156 58 196 112 196C170 196 206 150 236 112C266 74 304 30 366 30C422 30 462 66 462 112C462 160 424 192 372 192C310 192 270 154 236 112Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
