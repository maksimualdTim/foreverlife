'use client';

import type { ReactNode } from 'react';

import { useSession } from '@/lib/session/context';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { BrandLoop } from '@/components/ui/brand-loop';
import { cn } from '@/components/ui/cn';
import { ShellLink } from '@/layouts/app-shell/shell-link';

import { localized, toPath } from '../paths';
import type { Crumb, Media } from '../types';
import { bodyClass, displayClass, heroEntranceClass } from '../typography';
import { Band } from './band';
import { SiteImage } from './site-image';

function HeroBreadcrumbs({ items }: { items: Crumb[] }) {
  const { t } = useTranslation();
  const { locale } = useSession();
  const linkClass =
    'inline-flex min-h-11 items-center rounded-lg text-white/75 transition-colors hover:text-white';

  return (
    <nav aria-label={t('site.breadcrumbs')} className="relative z-10 pt-3">
      <ol className="flex flex-wrap items-center gap-x-1.5 text-sm font-medium">
        <li>
          <ShellLink href={localized(locale)} className={linkClass}>
            {t('shell.site.home')}
          </ShellLink>
        </li>
        {items.map((crumb, index) => (
          <li key={crumb.url} className="flex min-w-0 items-center gap-1.5">
            <ChevronRight
              aria-hidden="true"
              size={16}
              strokeWidth={1.75}
              className="shrink-0 text-white/50"
            />
            {index === items.length - 1 ? (
              <span aria-current="page" className="line-clamp-1 text-white">
                {crumb.label}
              </span>
            ) : (
              <ShellLink href={toPath(crumb.url)} className={linkClass}>
                {crumb.label}
              </ShellLink>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export type HeroStat = { value: string; label: string };

/** Big white numerals separated by hairlines (inside the hero, no cards). */
export function HeroStats({ stats }: { stats: HeroStat[] }) {
  return (
    <dl className="relative grid grid-cols-3 border-t border-white/15 py-7 lg:py-10">
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className={cn(
            'flex flex-col-reverse gap-2 px-3 sm:px-6 lg:px-10',
            index === 0 ? 'pl-0 sm:pl-0 lg:pl-0' : 'border-l border-white/15',
          )}
        >
          <dt className="text-sm leading-5 font-medium text-white/70">
            {stat.label}
          </dt>
          <dd className="text-[1.375rem] leading-none font-extrabold tracking-[-0.02em] whitespace-nowrap sm:text-5xl lg:text-6xl">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Dark «night» hero: white headline, gold BrandLoop over the photograph (never
 * across the text), optional brand
 * photograph bleeding to the right edge (top on mobile), optional stats row.
 */
export function SiteHero({
  title,
  intro,
  actions,
  image,
  breadcrumbs,
  footer,
  aside,
  kicker,
  compact = false,
}: {
  title: ReactNode;
  /** Small line above the headline (date, error code) — normal case. */
  kicker?: ReactNode;
  /** Smaller headline for long titles (articles). */
  compact?: boolean;
  intro?: ReactNode;
  actions?: ReactNode;
  image?: { media: Media; alt: string; position?: string };
  breadcrumbs?: Crumb[];
  /** Full-width row under the copy (stats). */
  footer?: ReactNode;
  /** Right column when there is no photograph. */
  aside?: ReactNode;
}) {
  return (
    <Band
      tone={image ? 'nightSolid' : 'night'}
      className="-mt-2 lg:-mt-6"
      backdrop={
        image && (
          <div className="absolute inset-x-0 top-0 h-[21rem] sm:h-[26rem] lg:inset-y-0 lg:right-0 lg:left-auto lg:h-auto lg:w-[56%]">
            <SiteImage
              media={image.media}
              alt={image.alt}
              sizes="(min-width: 1024px) 56vw, 100vw"
              priority
              className={cn(
                'size-full object-cover motion-safe:transition-transform motion-safe:duration-[1400ms] motion-safe:ease-out motion-safe:starting:scale-[1.04]',
                image.position,
              )}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/10 to-night lg:bg-gradient-to-r lg:from-night lg:via-night/35 lg:to-night/0" />
            <div className="absolute inset-x-0 bottom-0 hidden h-56 bg-gradient-to-t from-night to-night/0 lg:block" />
            {/* Cover the sub-pixel seams where the photo meets the band. */}
            <div className="absolute inset-y-0 -left-1 hidden w-3 bg-night lg:block" />
            <div className="absolute inset-x-0 -bottom-1 h-3 bg-night lg:hidden" />
            <BrandLoop className="absolute right-[4%] bottom-[16%] hidden w-[78%] max-w-none opacity-45 lg:block" />
          </div>
        )
      }
    >
      {breadcrumbs && breadcrumbs.length > 0 && (
        <HeroBreadcrumbs items={breadcrumbs} />
      )}
      <div
        className={cn(
          'relative grid gap-10 lg:grid-cols-12',
          image
            ? 'pt-[15rem] pb-12 sm:pt-[19rem] lg:min-h-[38rem] lg:items-center lg:py-24'
            : 'pt-12 pb-14 lg:pt-20 lg:pb-24',
        )}
      >
        <div className="relative lg:col-span-7 xl:col-span-6">
          {kicker && (
            <p className="mb-5 text-sm leading-5 font-medium text-white/70">
              {kicker}
            </p>
          )}
          <h1
            className={cn(
              compact
                ? 'text-[2.25rem] leading-[2.625rem] font-extrabold tracking-[-0.02em] lg:text-[3.5rem] lg:leading-[3.875rem]'
                : displayClass,
              heroEntranceClass,
            )}
          >
            {title}
          </h1>
          {intro && (
            <p
              className={cn(
                bodyClass,
                heroEntranceClass,
                'mt-6 text-white/80 motion-safe:delay-100',
              )}
            >
              {intro}
            </p>
          )}
          {actions && (
            <div
              className={cn(
                heroEntranceClass,
                'mt-9 flex flex-wrap gap-3 motion-safe:delay-200',
              )}
            >
              {actions}
            </div>
          )}
        </div>
        {aside && !image && (
          <div className="relative lg:col-span-5 lg:col-start-8">{aside}</div>
        )}
        {!image && !aside && (
          <BrandLoop className="absolute top-1/2 right-0 hidden w-[34rem] max-w-none -translate-y-1/2 opacity-60 lg:block" />
        )}
      </div>
      {footer}
    </Band>
  );
}
