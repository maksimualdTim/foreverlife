import type { ReactNode } from 'react';

import Link from '@/components/link';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/components/ui/cn';
import { StatList, StatRow } from '@/components/ui/stat-list';
import {
  formatOfficeDateTime,
  formatOfficeDay,
} from '@/features/office/lib/period';
import { formatMinorUnits, moneyToMinorUnits } from '@/features/wallet/money';
import { useFormatters } from '@/lib/format';
import { programName } from '@/lib/program-name';

import type { Activity, Page } from './types';

export const money = (value: string) =>
  formatMinorUnits(moneyToMinorUnits(value));
/** «16.10.2026, 14:05» in Tashkent time (same on the server and the client). */
export const date = (value: string) => formatOfficeDateTime(value);

export function Pager({ links }: { links: Page<unknown>['links'] }) {
  const { t } = useTranslation();
  const pages = links.filter((link) => link.url);

  if (pages.length <= 1) {
    return null;
  }

  return (
    <nav
      aria-label={t('shop.pagination')}
      className="mt-6 flex flex-wrap justify-center gap-2"
    >
      {pages.map((link, index) => (
        <Link
          key={index}
          href={link.url!}
          scroll={false}
          aria-current={link.active ? 'page' : undefined}
          className={cn(
            'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 text-[15px] font-bold transition-colors',
            link.active
              ? 'bg-primary text-white'
              : 'border border-line bg-surface text-ink hover:border-line-strong hover:text-primary',
          )}
        >
          {link.label.replace(/&laquo;/g, '←').replace(/&raquo;/g, '→')}
        </Link>
      ))}
    </nav>
  );
}

function VolumeHeading({ children }: { children: ReactNode }) {
  return <h3 className="text-lg font-bold text-ink">{children}</h3>;
}

/**
 * Partner activity in a period: status, program, personal points, branch
 * volumes and (for the current period) accumulated rank volumes.
 */
export function ActivityVolumes({
  activity,
  period,
  periodLabel,
  rankVolumes,
  showPending = true,
  wide = false,
}: {
  activity: Partial<Activity & { matched_pv: string }> | null | undefined;
  period?: { starts_at: string; ends_at: string };
  /** Defaults to «Текущий период». */
  periodLabel?: string;
  rankVolumes?: Record<string, string> | null;
  /** Show «Данные обновляются…» while the projection is not calculated yet. */
  showPending?: boolean;
  /** Two columns on desktop (page section rather than a dialog). */
  wide?: boolean;
}) {
  const { t } = useTranslation();
  const { points } = useFormatters();
  const matched =
    activity?.matched_pv ??
    (moneyToMinorUnits(activity?.left_pv ?? '0') <
    moneyToMinorUnits(activity?.right_pv ?? '0')
      ? (activity?.left_pv ?? '0')
      : (activity?.right_pv ?? '0'));

  return (
    <div
      className={cn(
        'grid gap-5',
        wide && 'lg:grid-cols-2 lg:items-start lg:gap-x-10 lg:gap-y-7',
      )}
    >
      <div className="grid gap-3">
        {period && (
          <p className="text-[15px] text-muted">
            {periodLabel ?? t('commerce.currentPeriod')}:{' '}
            <span className="font-medium whitespace-nowrap text-ink tabular-nums">
              {formatOfficeDay(period.starts_at)} —{' '}
              {formatOfficeDay(
                new Date(new Date(period.ends_at).getTime() - 1000),
              )}
            </span>
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={activity?.is_active ? 'success' : 'muted'} size="sm">
            <span
              aria-hidden="true"
              className={cn(
                'size-2 rounded-full',
                activity?.is_active ? 'bg-emerald-600' : 'bg-muted',
              )}
            />
            {t(activity?.is_active ? 'commerce.active' : 'commerce.inactive')}
          </Badge>
          <Badge tone="lavender" size="sm">
            {t('commerce.program')} {programName(activity?.program)}
          </Badge>
        </div>
        {activity?.expires_at && (
          <p className="text-[15px] text-muted">
            {t('commerce.expiration')}:{' '}
            <span className="font-medium text-ink">
              {date(activity.expires_at)}
            </span>
          </p>
        )}
      </div>

      <StatList>
        <StatRow
          label={t('commerce.personalPv')}
          hint={t('commerce.withUpgrade')}
          value={points(activity?.personal_pv ?? '0')}
        />
        <StatRow
          label={t('commerce.personalPv')}
          hint={t('commerce.withoutUpgrade')}
          value={points(activity?.personal_pv_without_upgrade ?? '0')}
        />
      </StatList>

      <div className="grid gap-3">
        <VolumeHeading>{t('cabinet.payouts.periodVolumes')}</VolumeHeading>
        <div className="grid grid-cols-2 gap-3">
          {(['left', 'right'] as const).map((side) => (
            <div
              className="rounded-control border border-line bg-canvas p-4"
              key={side}
            >
              <h4 className="text-[15px] text-muted">
                {t(`commerce.${side}`)}
              </h4>
              <p className="mt-1 text-xl font-extrabold text-ink tabular-nums">
                {points(activity?.[`${side}_pv`] ?? '0')}
              </p>
              <p className="mt-1 text-sm text-muted">
                {t('commerce.withoutUpgrade')}:{' '}
                <span className="tabular-nums">
                  {points(activity?.[`${side}_pv_without_upgrade`] ?? '0')}
                </span>
              </p>
            </div>
          ))}
        </div>
        <p className="flex items-baseline justify-between gap-3 rounded-control bg-lavender-soft px-4 py-3">
          <span className="text-[15px] text-ink">{t('commerce.matched')}</span>
          <strong className="text-lg font-extrabold text-primary-deep tabular-nums">
            {points(matched)}
          </strong>
        </p>
      </div>

      {rankVolumes && (
        <div className="grid gap-3">
          <VolumeHeading>{t('commerce.rankVolumes')}</VolumeHeading>
          <StatList>
            {(['left', 'right'] as const).map((side) => (
              <StatRow
                key={side}
                label={t(`commerce.${side}`)}
                hint={`${t('commerce.withoutUpgrade')}: ${points(
                  rankVolumes[`${side}_volume_without_upgrade`] ?? '0',
                )}`}
                value={points(
                  rankVolumes[`${side}_volume_with_upgrade`] ?? '0',
                )}
              />
            ))}
          </StatList>
        </div>
      )}

      {showPending && !activity?.recalculated_at && (
        <p role="status" className="animate-pulse text-sm text-muted">
          {t('commerce.projectionPending')}
        </p>
      )}
    </div>
  );
}
