/*
 * Public-page type scale (art direction §2a): Gilroy, normal case, tight
 * tracking on display sizes, ≤ 65 characters per line for running text.
 */

/** Hero headline: 40/44 → 72/76, weight 800. */
export const displayClass =
  'text-[2.5rem] leading-[2.75rem] font-extrabold tracking-[-0.02em] sm:text-[3.5rem] sm:leading-[3.75rem] lg:text-[4.5rem] lg:leading-[4.75rem]';

/** Section heading: 30/34 → 48/52, weight 800. */
export const h2Class =
  'text-[1.875rem] leading-[2.125rem] font-extrabold tracking-[-0.02em] lg:text-5xl lg:leading-[3.25rem]';

/** Sub-heading: 22/28 → 26/32, weight 700. */
export const h3Class =
  'text-[1.375rem] leading-7 font-bold lg:text-[1.625rem] lg:leading-8';

/** Running text: 16/26 → 18/30. */
export const bodyClass =
  'max-w-[65ch] text-base leading-[1.625rem] lg:text-lg lg:leading-[1.875rem]';

/** Captions and small labels: 14/20, weight 500. */
export const captionClass = 'text-sm leading-5 font-medium';

/** Container that matches the shell (1200px, same gutters). */
export const containerClass =
  'mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8';

/** Vertical rhythm of a light section that sits on the canvas. */
export const sectionClass = 'py-10 lg:py-16';

/** One-time entrance of hero content (CSS @starting-style, motion-safe). */
/*
 * Slide only — no fade: content that starts at opacity 0 does not count as
 * painted, which would delay First/Largest Contentful Paint.
 */
export const heroEntranceClass =
  'motion-safe:transition-[translate] motion-safe:duration-700 motion-safe:ease-out motion-safe:starting:translate-y-3';

/** Secondary action on dark bands (white outline, size matches `lg`). */
export const darkGhostButtonClass =
  'inline-flex min-h-14 items-center justify-center gap-2 rounded-control border border-white/35 px-6 text-lg font-bold text-white transition-colors hover:border-white hover:bg-white/10';
