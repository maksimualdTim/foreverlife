import { useTranslation } from 'react-i18next';

import type { Person } from '../types';
import { Carousel } from './carousel';

/** Partner stories: one large quote at a time, previous/next buttons. */
export function Testimonials({
  id,
  label,
  testimonials,
}: {
  id: string;
  label: string;
  testimonials: Person[];
}) {
  const { t } = useTranslation();

  return (
    <Carousel
      id={id}
      label={label}
      itemClassName="basis-full"
      items={testimonials.map((testimonial, index) => (
        <figure
          key={index}
          className="flex h-full flex-col justify-between gap-8"
        >
          <blockquote className="text-2xl leading-[2.125rem] font-medium tracking-[-0.01em] text-ink lg:text-[1.75rem] lg:leading-[2.5rem]">
            «{testimonial.quote}»
          </blockquote>
          <figcaption className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-night text-xl font-extrabold text-gold"
            >
              {testimonial.name.slice(0, 1)}
            </span>
            <span className="flex flex-col">
              <span className="text-lg font-bold">{testimonial.name}</span>
              <span className="text-sm text-muted">
                {t('site.slideCounter', {
                  current: index + 1,
                  total: testimonials.length,
                })}
              </span>
            </span>
          </figcaption>
        </figure>
      ))}
    />
  );
}
