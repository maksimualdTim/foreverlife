import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

import { prefersReducedMotion } from '../hooks';

/**
 * Horizontal CSS scroll-snap track with previous/next buttons. The track is a
 * focusable region, so arrow keys scroll it natively.
 */
export function Carousel({
  id,
  label,
  items,
  itemClassName,
  tone = 'light',
  aside,
}: {
  id: string;
  label: string;
  items: ReactNode[];
  tone?: 'light' | 'dark';
  /** Slide width classes (default: 86% → 62% → half). */
  itemClassName?: string;
  /** Shown left of the buttons (hint, counter). */
  aside?: ReactNode;
}) {
  const { t } = useTranslation();
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const updateEdges = useCallback(() => {
    const element = track.current;

    if (!element) {
      return;
    }

    setEdges({
      start: element.scrollLeft <= 4,
      end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const element = track.current;

    if (!element) {
      return;
    }

    updateEdges();
    element.addEventListener('scroll', updateEdges, { passive: true });
    window.addEventListener('resize', updateEdges);

    return () => {
      element.removeEventListener('scroll', updateEdges);
      window.removeEventListener('resize', updateEdges);
    };
  }, [updateEdges]);

  const move = (direction: -1 | 1) => {
    const element = track.current;
    const first = element?.querySelector('li');

    if (!element || !first) {
      return;
    }

    const gap =
      Number.parseFloat(getComputedStyle(first.parentElement!).columnGap) || 0;

    element.scrollBy({
      left: direction * (first.getBoundingClientRect().width + gap),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const buttonClass = cn(
    'inline-flex size-12 items-center justify-center rounded-full border transition-colors disabled:cursor-default disabled:opacity-40',
    tone === 'dark'
      ? 'border-white/25 text-white hover:enabled:bg-white/10'
      : 'border-line-strong bg-white text-primary hover:enabled:bg-lavender-soft',
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div
        id={id}
        ref={track}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="-mx-4 snap-x snap-mandatory scroll-px-4 overflow-x-auto overscroll-x-contain px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden"
      >
        <ul className="flex gap-3 sm:gap-4">
          {items.map((item, index) => (
            <li
              key={index}
              className={cn(
                'shrink-0 snap-start',
                itemClassName ??
                  'basis-[86%] sm:basis-[62%] lg:basis-[calc(50%-0.5rem)]',
              )}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">{aside}</div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            aria-controls={id}
            onClick={() => move(-1)}
            disabled={edges.start}
            className={buttonClass}
          >
            <ArrowLeft aria-hidden="true" size={22} strokeWidth={1.75} />
            <span className="sr-only">{t('site.previous')}</span>
          </button>
          <button
            type="button"
            aria-controls={id}
            onClick={() => move(1)}
            disabled={edges.end}
            className={buttonClass}
          >
            <ArrowRight aria-hidden="true" size={22} strokeWidth={1.75} />
            <span className="sr-only">{t('site.next')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
