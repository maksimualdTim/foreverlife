const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

/** Browser-only check for event handlers and effects. */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia(reducedMotionQuery).matches
  );
}
