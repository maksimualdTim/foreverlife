import { ImageOff } from 'lucide-react';

import { cn } from '@/components/ui/cn';

import type { ShopImage } from '../types';

/**
 * Responsive catalogue image (srcset when the gallery has one) with a soft
 * placeholder when there is no picture. The LCP image passes `eager`.
 */
export function ShopImg({
  image,
  alt,
  sizes = '(min-width: 1024px) 25vw, 50vw',
  eager = false,
  className,
}: {
  image: ShopImage | null;
  alt: string;
  sizes?: string;
  eager?: boolean;
  className?: string;
}) {
  if (image === null) {
    return (
      <span
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        className={cn(
          'flex size-full items-center justify-center bg-lavender-soft text-primary/40',
          className,
        )}
      >
        <ImageOff aria-hidden="true" size={32} strokeWidth={1.5} />
      </span>
    );
  }

  return (
    <img
      src={image.src}
      srcSet={image.srcset ?? undefined}
      sizes={image.srcset ? sizes : undefined}
      width={image.width ?? undefined}
      height={image.height ?? undefined}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className={cn('size-full object-cover', className)}
    />
  );
}
