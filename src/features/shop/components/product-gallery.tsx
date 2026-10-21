import { useCallback, useRef, useState } from 'react';

import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

import type { ShopImage } from '../types';
import { ShopImg } from './shop-image';

/**
 * Swipeable gallery: native horizontal scroll with snap points (touch,
 * trackpad, arrow keys when focused) and dots that jump to a photo.
 */
export function ProductGallery({
  images,
  name,
}: {
  images: ShopImage[];
  name: string;
}) {
  const { t } = useTranslation();
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const slides = images.length > 0 ? images : [null];

  const onScroll = useCallback(() => {
    const element = track.current;
    if (element && element.clientWidth > 0) {
      setActive(Math.round(element.scrollLeft / element.clientWidth));
    }
  }, []);

  const show = (index: number) => {
    const element = track.current;
    if (!element) {
      return;
    }
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    element.scrollTo({
      left: index * element.clientWidth,
      behavior: reduce ? 'auto' : 'smooth',
    });
    setActive(index);
  };

  return (
    <div className="rounded-card border border-line bg-surface p-2 shadow-card">
      <div
        ref={track}
        onScroll={onScroll}
        tabIndex={slides.length > 1 ? 0 : undefined}
        role="region"
        aria-roledescription="carousel"
        aria-label={t('store.product.gallery')}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[0.95rem] [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-vivid [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((image, index) => (
          <div
            key={image?.src ?? index}
            role="group"
            aria-roledescription="slide"
            aria-label={t('store.product.photo', {
              number: index + 1,
              count: slides.length,
            })}
            className="aspect-[4/3] w-full shrink-0 snap-center overflow-hidden bg-lavender-soft sm:aspect-[16/10] lg:aspect-[4/3]"
          >
            <ShopImg
              image={image}
              alt={index === 0 ? name : ''}
              eager={index === 0}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-contain"
            />
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="flex justify-center gap-1 pt-2">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-current={index === active ? 'true' : undefined}
              onClick={() => show(index)}
              className="inline-flex size-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-primary-vivid"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'size-2.5 rounded-full transition-colors',
                  index === active ? 'bg-primary-vivid' : 'bg-line-strong',
                )}
              />
              <span className="sr-only">
                {t('store.product.showPhoto', { number: index + 1 })}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
