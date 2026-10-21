'use client';

import { useTransition } from 'react';

import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

import { useMonthLabel } from '../lib/period';

export type PayoutPeriod = {
  id: number;
  starts_at: string;
  ends_at: string;
  status: 'open' | 'calculating' | 'settled';
  year: number;
  month: number;
};

/**
 * «Октябрь 2026 ⌄» pill. The first option is the current period (plain
 * /office); past periods open read-only via ?period=<id>.
 */
export function PeriodSelect({
  periods,
  selectedId,
  className,
}: {
  periods: PayoutPeriod[];
  selectedId: number;
  className?: string;
}) {
  const { t } = useTranslation();
  const monthLabel = useMonthLabel();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const currentId = periods[0]?.id;

  const select = (id: number) => {
    startTransition(() => {
      router.push(id === currentId ? pathname : `${pathname}?period=${id}`, {
        scroll: false,
      });
    });
  };

  return (
    <label className={cn('relative inline-flex shrink-0', className)}>
      <span className="sr-only">{t('cabinet.payouts.period')}</span>
      <select
        value={selectedId}
        disabled={isPending}
        aria-busy={isPending}
        onChange={(event) => select(Number(event.target.value))}
        className="h-10 max-w-[10.5rem] cursor-pointer appearance-none truncate rounded-full border border-line bg-surface pr-10 pl-4 text-[15px] font-medium text-ink shadow-card transition-colors outline-none hover:border-line-strong focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-progress disabled:opacity-70 sm:h-12 sm:max-w-none sm:pr-11 sm:pl-5 sm:text-[17px]"
      >
        {periods.map((period) => (
          <option key={period.id} value={period.id}>
            {monthLabel(period.month, period.year)}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        size={20}
        strokeWidth={1.75}
        className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink sm:right-4"
      />
    </label>
  );
}
