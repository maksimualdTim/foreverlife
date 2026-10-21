import type { Media } from '../types';

/**
 * Responsive image: explicit size (no layout shift), srcset/sizes, lazy by
 * default. `priority` marks the LCP image (eager + fetchpriority=high).
 */
export function SiteImage({
  media,
  alt,
  sizes = '(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw',
  priority = false,
  eager = false,
  width,
  height,
  className,
}: {
  media: Media;
  alt: string;
  sizes?: string;
  priority?: boolean;
  /** Above the fold but not the LCP element. */
  eager?: boolean;
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    <img
      src={media.src}
      srcSet={media.srcset}
      sizes={media.srcset ? sizes : undefined}
      width={width ?? media.width}
      height={height ?? media.height}
      alt={alt}
      loading={priority || eager ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={className}
    />
  );
}
