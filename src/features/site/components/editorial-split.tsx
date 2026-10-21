import type { ReactNode } from 'react';

import { cn } from '@/components/ui/cn';

import type { Media } from '../types';
import { SiteImage } from './site-image';

/** Photo on 7 columns, text on 5 (sides alternate with `reverse`). */
export function EditorialSplit({
  image,
  reverse = false,
  children,
  className,
  labelledBy,
  id,
}: {
  image: { media: Media; alt: string; aspect?: string };
  reverse?: boolean;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        'grid scroll-mt-24 items-center gap-8 py-10 lg:grid-cols-12 lg:gap-16 lg:py-16',
        className,
      )}
    >
      <div className={cn('lg:col-span-7', reverse && 'lg:order-2')}>
        <SiteImage
          media={image.media}
          alt={image.alt}
          sizes="(min-width: 1200px) 680px, (min-width: 1024px) 58vw, 100vw"
          className={cn(
            'w-full rounded-[1.75rem] bg-lavender-soft object-cover',
            image.aspect ?? 'aspect-[4/3]',
          )}
        />
      </div>
      <div className="flex flex-col items-start gap-5 lg:col-span-5">
        {children}
      </div>
    </section>
  );
}
