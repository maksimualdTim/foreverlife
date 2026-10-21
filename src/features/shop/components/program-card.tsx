import Link from '@/components/link';
import { CalendarDays } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { BrandLoop } from '@/components/ui/brand-loop';
import { buttonClass } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { useFormatters } from '@/lib/format';

import type { ProgramData } from '../types';
import { useMonths } from '../use-shop';

/**
 * PRO — light lavender surface; ELITE — plum with the gold brand loop (the
 * page's single motif). Large on desktop, two side by side on phones.
 */
export function ProgramCard({ program }: { program: ProgramData }) {
  const { t } = useTranslation();
  const { points } = useFormatters();
  const months = useMonths();
  const elite = program.code === 'elite';

  return (
    <article
      className={cn(
        'relative isolate flex h-full flex-col overflow-hidden rounded-card p-4 sm:p-6 lg:min-h-72 lg:p-9',
        elite
          ? 'bg-gradient-to-br from-plum via-plum to-night-soft text-white'
          : 'border border-line-strong bg-gradient-to-br from-white via-lavender-soft to-lavender text-ink',
      )}
    >
      {elite && (
        <BrandLoop className="absolute -top-6 -right-16 -z-10 h-32 w-auto opacity-90 sm:h-44 lg:-top-4 lg:-right-10 lg:h-64" />
      )}
      <h3
        className={cn(
          'text-xl font-extrabold sm:text-2xl lg:text-[1.75rem]',
          elite ? 'text-gold' : 'text-primary-deep',
        )}
      >
        {program.label}
      </h3>
      <p
        className={cn(
          'mt-1 text-[2rem] leading-none font-extrabold tracking-[-0.02em] tabular-nums sm:text-[2.75rem] lg:mt-3 lg:text-[4rem]',
          elite ? 'text-white' : 'text-primary-deep',
        )}
      >
        {points(program.points)}
      </p>
      <p
        className={cn(
          'mt-3 flex items-center gap-2 text-sm sm:text-base lg:mt-4 lg:text-lg',
          elite ? 'text-white/90' : 'text-default-700',
        )}
      >
        <CalendarDays
          aria-hidden="true"
          size={22}
          strokeWidth={1.75}
          className={cn('shrink-0', elite ? 'text-white' : 'text-primary')}
        />
        {months(program.months)}
      </p>
      <div className="mt-4 sm:mt-6 lg:mt-auto lg:pt-8">
        <Link
          href={program.url}
          className={buttonClass({
            variant: elite ? 'white' : 'primary',
            size: 'sm',
            block: true,
            className: 'sm:min-h-12 sm:text-[15px] lg:w-auto lg:px-8',
          })}
        >
          {t('store.programs.choose', { name: program.label })}
        </Link>
      </div>
    </article>
  );
}
