'use client';

import { useTransition } from 'react';

import { useRouter } from 'next/navigation';
import { ChevronDown, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';
import type { RegionCode } from '@/features/office/types';

import { api } from '@/lib/api/client';
import { useSession } from '@/lib/session/context';
import { RegionFlag } from './icons';

const REGIONS: Array<{ code: RegionCode; currency: 'UZS' | 'KZT' }> = [
  { code: 'UZ', currency: 'UZS' },
  { code: 'KZ', currency: 'KZT' },
];

const pill =
  'relative inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-2 text-[15px] font-medium text-ink shadow-card';

/**
 * Guests choose the market whose prices they see («Узбекистан · UZS»);
 * signed-in partners are bound to the country of their phone number.
 */
export function RegionSelect({ className }: { className?: string }) {
  const { t } = useTranslation();
  const { region } = useSession();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const label = (code: RegionCode, currency: string) =>
    t('store.region.current', {
      country: t(`shell.regions.${code}`),
      currency,
    });

  if (region.locked) {
    return (
      <p
        className={cn(pill, 'pr-4', className)}
        title={t('store.region.locked')}
      >
        <RegionFlag code={region.code} />
        <span>{label(region.code, region.currency)}</span>
        <Lock aria-hidden="true" size={16} className="text-muted" />
        <span className="sr-only">. {t('store.region.locked')}</span>
      </p>
    );
  }

  return (
    <label
      className={cn(
        pill,
        'pr-9 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary-vivid',
        className,
      )}
    >
      <span className="sr-only">{t('store.region.label')}</span>
      <RegionFlag code={region.code} />
      <select
        value={region.code}
        disabled={isPending}
        onChange={(event) => {
          const chosen = event.target.value;
          // Prices on every page depend on the market: render again.
          void api
            .post('region', { region: chosen })
            .then(() => startTransition(() => router.refresh()));
        }}
        className="cursor-pointer appearance-none bg-transparent pr-1 outline-none"
      >
        {REGIONS.map((option) => (
          <option key={option.code} value={option.code}>
            {label(option.code, option.currency)}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        size={18}
        strokeWidth={2}
        className="pointer-events-none absolute right-3 text-ink"
      />
    </label>
  );
}
